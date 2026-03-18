import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import * as request from "supertest";
import { AppModule } from "../../app.module";

describe("OrdersController (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("VADER - POST /orders/quote should return quote object", async () => {
    const payload = {
      state: "SP",
      couponCode: "WELCOME10",
      items: [
        { sku: "NOTEBOOK", quantity: 1, unitPrice: 600 },
        { sku: "MOUSE", quantity: 1, unitPrice: 50 },
      ],
    };

    const response = await request(app.getHttpServer())
      .post("/orders/quote")
      .send(payload)
      .expect(201);

    expect(response.body).toMatchObject({
      subtotal: 650,
      discount: 123.5,
      shipping: 0,
      tax: 94.77,
      total: 621.27,
    });
  });

  it("VADER - should create, get and update order status follow status flow", async () => {
    const createRes = await request(app.getHttpServer())
      .post("/orders")
      .send({
        customerId: "cust-101",
        state: "RJ",
        items: [{ sku: "ITEM-1", quantity: 1, unitPrice: 220 }],
      })
      .expect(201);

    expect(createRes.body).toHaveProperty("id");
    expect(createRes.body.status).toBe("CREATED");

    const orderId = createRes.body.id;

    const getRes = await request(app.getHttpServer())
      .get(`/orders/${orderId}`)
      .expect(200);
    expect(getRes.body.id).toBe(orderId);

    const patchRes = await request(app.getHttpServer())
      .patch(`/orders/${orderId}/status`)
      .send({ status: "PAID" })
      .expect(200);
    expect(patchRes.body.status).toBe("PAID");

    await request(app.getHttpServer())
      .patch(`/orders/${orderId}/status`)
      .send({ status: "DELIVERED" })
      .expect(409);
  });

  it("VADER - should return 404 for unknown order", async () => {
    await request(app.getHttpServer()).get("/orders/unknown-999").expect(404);
  });

  it("VADER - should return 400 when setting same status", async () => {
    const createRes = await request(app.getHttpServer())
      .post("/orders")
      .send({
        customerId: "cust-102",
        state: "MG",
        items: [{ sku: "A", quantity: 1, unitPrice: 100 }],
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/orders/${createRes.body.id}/status`)
      .send({ status: "CREATED" })
      .expect(400);
  });
});
