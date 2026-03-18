import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller";
import { OrdersPricingService } from "./orders-pricing.service";
import { OrdersRepository } from "./orders.repository";
import { OrdersService } from "./orders.service";

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository, OrdersPricingService],
})
export class OrdersModule {}
