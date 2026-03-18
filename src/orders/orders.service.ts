import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CreateOrderDto } from "./dto/create-order.dto";
import { QuoteOrderDto } from "./dto/quote-order.dto";
import { OrderStatus } from "./order-status.enum";
import { Order, QuoteResult } from "./order.interface";
import { ORDERS_ALLOWED_TRANSITIONS } from "./orders.constants";
import { OrdersPricingService } from "./orders-pricing.service";
import { OrdersRepository } from "./orders.repository";

@Injectable()
export class OrdersService {
  constructor(
    private readonly repository: OrdersRepository,
    private readonly pricingService: OrdersPricingService,
  ) {}

  calculateQuote(payload: QuoteOrderDto): QuoteResult {
    return this.pricingService.calculateQuote(payload);
  }

  createOrder(payload: CreateOrderDto): Order {
    const quote = this.calculateQuote(payload);
    const order: Order = {
      id: this.repository.nextId(),
      customerId: payload.customerId,
      state: payload.state.toUpperCase(),
      status: OrderStatus.CREATED,
      items: payload.items.map((item) => ({ ...item })),
      couponCode: payload.couponCode,
      createdAt: new Date().toISOString(),
      ...quote,
    };

    return this.repository.save(order);
  }

  getOrderById(id: string): Order {
    const order = this.repository.findById(id);
    if (!order) {
      throw new NotFoundException(`Order ${id} not found.`);
    }

    return order;
  }

  updateOrderStatus(id: string, newStatus: OrderStatus): Order {
    const current = this.getOrderById(id);

    if (current.status === newStatus) {
      throw new BadRequestException(
        `Order ${id} is already in status ${newStatus}.`,
      );
    }

    const allowed = ORDERS_ALLOWED_TRANSITIONS[current.status];
    if (!allowed.includes(newStatus)) {
      throw new ConflictException(
        `Invalid status transition: ${current.status} -> ${newStatus}.`,
      );
    }

    const updated = this.repository.updateStatus(id, newStatus);
    if (!updated) {
      throw new NotFoundException(`Order ${id} not found.`);
    }

    return updated;
  }
}
