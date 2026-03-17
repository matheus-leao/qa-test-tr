import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { OrdersService } from '../../orders/orders.service';
import { OrdersRepository } from '../../orders/orders.repository';
import { OrdersPricingService } from '../../orders/orders-pricing.service';
import { OrderStatus } from '../../orders/order-status.enum';

describe('OrdersService', () => {
  let service: OrdersService;
  let repository: OrdersRepository;
  let pricingService: OrdersPricingService;

  beforeEach(() => {
    repository = new OrdersRepository();
    pricingService = new OrdersPricingService();
    service = new OrdersService(repository, pricingService);
  });

  it('should create order with quote values', () => {
    const payload = {
      customerId: 'cust-1',
      state: 'RJ',
      items: [{ sku: 'ITEMZ', quantity: 1, unitPrice: 220 }]
    };

    const order = service.createOrder(payload as any);

    expect(order.id).toBe('ord_0001');
    expect(order.status).toBe(OrderStatus.CREATED);
    expect(order.subtotal).toBe(220);
    expect(order.state).toBe('RJ');
  });

  it('should retrieve existing order by id', () => {
    const payload = { customerId: 'cust-2', state: 'SP', items: [{ sku: 'A', quantity: 1, unitPrice: 100 }] };
    const order = service.createOrder(payload as any);

    const fetched = service.getOrderById(order.id);

    expect(fetched).toEqual(order);
  });

  it('should throw NotFoundException for unknown order id', () => {
    expect(() => service.getOrderById('ord_9999')).toThrow(NotFoundException);
  });

  it('should allow valid status transition CREATED->PAID', () => {
    const order = service.createOrder({ customerId: 'c', state: 'SP', items: [{ sku: 'X', quantity: 1, unitPrice: 50 }] } as any);

    const updated = service.updateOrderStatus(order.id, OrderStatus.PAID);
    expect(updated.status).toBe(OrderStatus.PAID);
  });

  it('should reject identical status with BadRequestException', () => {
    const order = service.createOrder({ customerId: 'c', state: 'SP', items: [{ sku: 'X', quantity: 1, unitPrice: 50 }] } as any);
    expect(() => service.updateOrderStatus(order.id, OrderStatus.CREATED)).toThrow(BadRequestException);
  });

  it('should reject invalid transition with ConflictException', () => {
    const order = service.createOrder({ customerId: 'c', state: 'SP', items: [{ sku: 'X', quantity: 1, unitPrice: 50 }] } as any);
    expect(() => service.updateOrderStatus(order.id, OrderStatus.DELIVERED)).toThrow(ConflictException);
  });
});
