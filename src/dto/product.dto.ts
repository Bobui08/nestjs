import { IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProductDto {
  @ApiProperty({
    description: 'Category ID that the product belongs to',
    example: 1,
    required: true,
  })
  @IsNotEmpty({ message: 'Category ID should not be empty' })
  categoryId: number;

  @ApiProperty({
    description: 'Name of the product (minimum 5 characters)',
    example: 'Gaming Laptop',
    minLength: 5,
    required: true,
  })
  @IsNotEmpty({ message: 'Product name should not be empty' })
  @MinLength(5, { message: 'Product name must be at least 5 characters long' })
  productName: string;

  @ApiProperty({
    description: 'Price of the product',
    example: 1299.99,
    required: true,
  })
  @IsNotEmpty({ message: 'Price should not be empty' })
  price: number;
}
