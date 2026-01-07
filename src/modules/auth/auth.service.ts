import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from 'src/dto/register.dto';
import { Role } from 'src/common/enum/role.enum';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // Hash password trước khi lưu vào database
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  // Verify password với password đã hash
  async comparePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  async validateUser(username: string, password: string): Promise<UserEntity> {
    const user = await this.userRepository.findOne({ where: { username } });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // So sánh password plaintext với password đã hash
    const isPasswordValid = await this.comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async register(registerDto: RegisterDto): Promise<UserEntity> {
    const { username, password, role } = registerDto;

    const existingUser = await this.userRepository.findOne({
      where: { username },
    });

    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    const hashedPassword = await this.hashPassword(password);
    const newUser = this.userRepository.create({
      username,
      password: hashedPassword,
      role: role || Role.USER,
      tokenVersion: 0,
    });

    return await this.userRepository.save(newUser);
  }

  async login(
    user: UserEntity,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
      tokenVersion: user.tokenVersion,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET_KEY'),
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
    } as any);

    const refreshToken = this.jwtService.sign(
      { ...payload, tokenType: 'refresh' },
      {
        secret: this.configService.get<string>('REFRESH_JWT_SECRET'),
        expiresIn:
          this.configService.get<string>('REFRESH_JWT_EXPIRE_IN') || '7d',
      } as any,
    );

    // Hash và lưu refresh token vào database
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    await this.userRepository.update(user.id, {
      refreshToken: hashedRefreshToken,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async logout(userId: number): Promise<void> {
    await this.userRepository
      .createQueryBuilder()
      .update(UserEntity)
      .set({
        refreshToken: () => 'NULL',
        tokenVersion: () => 'tokenVersion + 1',
      })
      .where('id = :id', { id: userId })
      .execute();
  }

  // ✅ REFRESH TOKEN với ROTATION và REUSE DETECTION
  async refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const decoded = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('REFRESH_JWT_SECRET'),
      });

      if (decoded.tokenType !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }

      const user = await this.userRepository.findOne({
        where: { id: decoded.sub },
      });

      if (!user?.refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Check tokenVersion
      if (decoded.tokenVersion !== user.tokenVersion) {
        // Token reuse detected
        await this.userRepository
          .createQueryBuilder()
          .update(UserEntity)
          .set({
            refreshToken: () => 'NULL',
            tokenVersion: () => 'tokenVersion + 1',
          })
          .where('id = :id', { id: user.id })
          .execute();
        throw new UnauthorizedException('Token reuse detected');
      }

      const isRefreshTokenValid = await bcrypt.compare(
        refreshToken,
        user.refreshToken,
      );

      if (!isRefreshTokenValid) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // ✅ TOKEN ROTATION: Increment tokenVersion và tạo tokens mới
      const newTokenVersion = (user.tokenVersion || 0) + 1;

      const payload = {
        sub: user.id,
        username: user.username,
        role: user.role,
        tokenVersion: newTokenVersion,
      };

      const newAccessToken = this.jwtService.sign(payload, {
        secret: this.configService.get<string>('JWT_SECRET_KEY'),
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
      } as any);

      const newRefreshToken = this.jwtService.sign(
        { ...payload, tokenType: 'refresh' },
        {
          secret: this.configService.get<string>('REFRESH_JWT_SECRET'),
          expiresIn:
            this.configService.get<string>('REFRESH_JWT_EXPIRE_IN') || '7d',
        } as any,
      );

      // Hash và lưu refresh token mới vào database
      const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);
      await this.userRepository.update(user.id, {
        refreshToken: hashedNewRefreshToken,
        tokenVersion: newTokenVersion,
      });

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      console.error('Refresh token error:', error);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
