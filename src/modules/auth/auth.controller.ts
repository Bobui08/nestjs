import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from 'src/dto/login.dto';
import { RefreshJwtDto } from 'src/dto/refresh-jwt.dto';
import { AuthGuard } from '@nestjs/passport';
import { RegisterDto } from 'src/dto/register.dto';
import { UserEntity } from 'src/entities/user.entity';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register new user' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 400, description: 'Bad request - validation error' })
  @ApiResponse({ status: 409, description: 'Username already exists' })
  async register(@Body() registerDto: RegisterDto): Promise<UserEntity> {
    const user = await this.authService.register(registerDto);

    // ko trả về password đã hash cho client
    const { password, ...result } = user;
    return result as UserEntity;
  }

  @Post('login')
  @UseGuards(AuthGuard('local'))
  @ApiOperation({ summary: 'Login with username and password' })
  @ApiResponse({ status: 200, description: 'Login successful, returns access and refresh tokens' })
  @ApiResponse({ status: 401, description: 'Unauthorized - invalid credentials' })
  async login(
    @Body() _loginDto: LoginDto,
    @Req() req,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // user này là return từ LocalStrategy.validate()
    return this.authService.login(req.user);
  }

  @Post('refresh-token')
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiResponse({ status: 200, description: 'New access token generated' })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refreshToken(
    @Body() refreshJwtDto: RefreshJwtDto,
  ): Promise<{ accessToken: string }> {
    return this.authService.refreshToken(refreshJwtDto.refreshToken);
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Logout current user' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  @ApiResponse({ status: 401, description: 'Unauthorized - invalid or missing JWT token' })
  async logout(@Req() req): Promise<{ message: string }> {
    await this.authService.logout(req.user.sub);
    return { message: 'Logout successful' };
  }
}
