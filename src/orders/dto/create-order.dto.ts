import { IsString, MinLength } from 'class-validator';
import { QuoteOrderDto } from './quote-order.dto';

export class CreateOrderDto extends QuoteOrderDto {
  @IsString()
  @MinLength(3)
  customerId!: string;
}

