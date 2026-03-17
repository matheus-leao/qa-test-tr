import { Injectable } from '@nestjs/common';
import { Order } from './order.interface';
import { OrderStatus } from './order-status.enum';

@Injectable()
export class OrdersRepository {
  private readonly orders = new Map<string, Order>();
  private sequence = 0;

  nextId(): string {
    this.sequence += 1;
    return `ord_${this.sequence.toString().padStart(4, '0')}`;
  }

  save(order: Order): Order {
    this.orders.set(order.id, order);
    return order;
  }

  findById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  updateStatus(id: string, status: OrderStatus): Order | undefined {
    const order = this.orders.get(id);
    if (!order) {
      return undefined;
    }

    const updated = { ...order, status };
    this.orders.set(id, updated);
    return updated;
  }
}

