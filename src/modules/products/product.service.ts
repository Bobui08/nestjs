import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductDto } from 'src/dto/product.dto';
import { ProductEntity } from 'src/entities/product.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(ProductEntity)
    private productRepository: Repository<ProductEntity>,
  ) {}

  getProducts(): Promise<ProductEntity[]> {
    return this.productRepository.find();
  }

  async getProductById(id: number): Promise<ProductEntity> {
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async createProduct(productDto: ProductDto): Promise<ProductEntity> {
    const newProduct = this.productRepository.create(productDto);
    return this.productRepository.save(newProduct);
  }

  async updateProduct(
    id: number,
    productDto: ProductDto,
  ): Promise<ProductEntity> {
    const product = await this.getProductById(id);

    Object.assign(product, productDto);

    return this.productRepository.save(product);
  }

  async deleteProduct(id: number): Promise<string> {
    const result = await this.productRepository.delete(id);

    if (result.affected === 0) {
      // affected là số dòng bị ảnh hưởng (ví dụ: ta xóa 1 dòng thì affected = 1 )
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return 'Product deleted successfully';
  }
}
