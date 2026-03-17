import { IsNumber, IsString, Min } from 'class-validator';

export class OrderItemDto {
  @IsString()
  sku!: string;

  @IsNumber()
  @Min(1)
  quantity!: number;

  @IsNumber()
  @Min(0.01)
  unitPrice!: number;
}

