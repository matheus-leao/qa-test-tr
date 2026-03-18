import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { CreateOrderDto } from "./dto/create-order.dto";
import { QuoteOrderDto } from "./dto/quote-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";
import { Order, QuoteResult } from "./order.interface";
import { OrdersService } from "./orders.service";

@Controller("orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post("quote")
  quoteOrder(@Body() payload: QuoteOrderDto): QuoteResult {
    return this.ordersService.calculateQuote(payload);
  }

  @Post()
  createOrder(@Body() payload: CreateOrderDto): Order {
    return this.ordersService.createOrder(payload);
  }

  @Get(":id")
  getOrder(@Param("id") id: string): Order {
    return this.ordersService.getOrderById(id);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() payload: UpdateOrderStatusDto,
  ): Order {
    return this.ordersService.updateOrderStatus(id, payload.status);
  }
}
