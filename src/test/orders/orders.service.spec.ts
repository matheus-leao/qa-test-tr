import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { OrdersService } from "../../orders/orders.service";
import { OrdersRepository } from "../../orders/orders.repository";
import { OrdersPricingService } from "../../orders/orders-pricing.service";
import { OrderStatus } from "../../orders/order-status.enum";
import { Order } from "src/orders/order.interface";
import * as sinon from "sinon";

const basePaidOrder: Order = {
  id: "ord_9999",
  state: "SP",
  status: OrderStatus.PAID,
  items: [{ sku: "X", quantity: 1, unitPrice: 50 }],
  customerId: "",
  createdAt: "",
  subtotal: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  total: 0,
};

describe("OrdersService", () => {
  let service: OrdersService;
  let repository: OrdersRepository;
  let pricingService: OrdersPricingService;

  beforeEach(() => {
    repository = new OrdersRepository();
    pricingService = new OrdersPricingService();
    service = new OrdersService(repository, pricingService);
  });

  afterEach(() => {
    sinon.restore();
  });

  it("should create order with quote values", () => {
    const payload = {
      customerId: "cust-1",
      state: "RJ",
      items: [{ sku: "ITEMZ", quantity: 1, unitPrice: 220 }],
    };

    const order = service.createOrder(payload as any);

    expect(order.id).toBe("ord_0001");
    expect(order.status).toBe(OrderStatus.CREATED);
    expect(order.subtotal).toBe(220);
    expect(order.state).toBe("RJ");
  });

  it("should retrieve existing order by id", () => {
    const payload = {
      customerId: "cust-2",
      state: "SP",
      items: [{ sku: "A", quantity: 1, unitPrice: 100 }],
    };
    const order = service.createOrder(payload as any);

    const fetched = service.getOrderById(order.id);

    expect(fetched).toEqual(order);
  });

  it("should allow valid status transition CREATED -> PAID", () => {
    const order = service.createOrder({
      customerId: "c",
      state: "SP",
      items: [{ sku: "X", quantity: 1, unitPrice: 50 }],
    } as Order);

    const updated = service.updateOrderStatus(order.id, OrderStatus.PAID);
    expect(updated.status).toBe(OrderStatus.PAID);
  });

  it("should allow valid status transition CREATED -> CANCELLED", () => {
    const order = service.createOrder({
      customerId: "c",
      state: "SP",
      items: [{ sku: "X", quantity: 1, unitPrice: 50 }],
    } as Order);

    const updated = service.updateOrderStatus(order.id, OrderStatus.CANCELLED);
    expect(updated.status).toBe(OrderStatus.CANCELLED);
  });

  it("should allow valid status transition PAID -> SHIPPED", () => {
    sinon.stub(service, "getOrderById").returns(basePaidOrder);
    sinon
      .stub(repository, "updateStatus")
      .callsFake((id, status) => ({ ...basePaidOrder, status }) as Order);

    const updated = service.updateOrderStatus(
      basePaidOrder.id,
      OrderStatus.SHIPPED,
    );
    expect(updated.status).toBe(OrderStatus.SHIPPED);
  });

  it("should allow valid status transition PAID -> CANCELLED", () => {
    sinon.stub(service, "getOrderById").returns(basePaidOrder);
    sinon
      .stub(repository, "updateStatus")
      .callsFake((id, status) => ({ ...basePaidOrder, status }) as Order);

    const updated = service.updateOrderStatus(
      basePaidOrder.id,
      OrderStatus.CANCELLED,
    );
    expect(updated.status).toBe(OrderStatus.CANCELLED);
  });

  it("should allow valid status transition SHIPPED -> DELIVERED", () => {
    const order = {
      id: "ord_9997",
      state: "SP",
      status: OrderStatus.SHIPPED,
      items: [{ sku: "X", quantity: 1, unitPrice: 50 }],
    } as Order;
    sinon.stub(service, "getOrderById").returns(order);
    sinon
      .stub(repository, "updateStatus")
      .callsFake((id, status) => ({ ...order, status }) as Order);

    const updated = service.updateOrderStatus(order.id, OrderStatus.DELIVERED);
    expect(updated.status).toBe(OrderStatus.DELIVERED);
  });

  it("should reject identical status with BadRequestException", () => {
    const order = service.createOrder({
      customerId: "c",
      state: "SP",
      items: [{ sku: "X", quantity: 1, unitPrice: 50 }],
    } as Order);
    expect(() =>
      service.updateOrderStatus(order.id, OrderStatus.CREATED),
    ).toThrow(BadRequestException);
  });

  it("should reject invalid transition with ConflictException", () => {
    const order = service.createOrder({
      customerId: "c",
      state: "SP",
      items: [{ sku: "X", quantity: 1, unitPrice: 50 }],
    } as Order);
    expect(() =>
      service.updateOrderStatus(order.id, OrderStatus.DELIVERED),
    ).toThrow(ConflictException);
  });

  it("should throw NotFoundException for unknown order id", () => {
    expect(() => service.getOrderById("ord_9999")).toThrow(NotFoundException);
  });
});
