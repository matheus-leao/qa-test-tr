import { OrdersRepository } from "../../orders/orders.repository";
import { OrderStatus } from "../../orders/order-status.enum";

describe("OrdersRepository", () => {
  let repository: OrdersRepository;

  beforeEach(() => {
    repository = new OrdersRepository();
  });

  it("should generate sequential IDs", () => {
    const firstId = repository.nextId();
    const secondId = repository.nextId();

    expect(firstId).toBe("ord_0001");
    expect(secondId).toBe("ord_0002");
  });

  it("should save and find order by id", () => {
    const order = {
      id: "ord_0001",
      customerId: "c1",
      state: "SP",
      status: OrderStatus.CREATED,
      items: [],
      createdAt: new Date().toISOString(),
      subtotal: 0,
      discount: 0,
      shipping: 0,
      tax: 0,
      total: 0,
    };

    repository.save(order);
    const found = repository.findById("ord_0001");

    expect(found).toEqual(order);
  });

  it("should update status and return updated order", () => {
    const order = {
      id: "ord_0001",
      customerId: "c1",
      state: "SP",
      status: OrderStatus.CREATED,
      items: [],
      createdAt: new Date().toISOString(),
      subtotal: 0,
      discount: 0,
      shipping: 0,
      tax: 0,
      total: 0,
    };

    repository.save(order);
    const updated = repository.updateStatus("ord_0001", OrderStatus.PAID);

    expect(updated).toMatchObject({ ...order, status: OrderStatus.PAID });
    const found = repository.findById("ord_0001");
    expect(found).toBeDefined();
    expect(found!.status).toBe(OrderStatus.PAID);
  });

  it("should return undefined when updating status for nonexistent order", () => {
    const updated = repository.updateStatus("unknown", OrderStatus.PAID);
    expect(updated).toBeUndefined();
  });
});
