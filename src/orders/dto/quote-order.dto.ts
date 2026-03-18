import { Type } from "class-transformer";
import {
  IsArray,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from "class-validator";
import { OrderItemDto } from "./order-item.dto";

export class QuoteOrderDto {
  @IsString()
  @Length(2, 2)
  state!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];

  @IsOptional()
  @IsString()
  couponCode?: string;
}
