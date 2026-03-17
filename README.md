# Practical Test - QA Tester (NestJS)

Base project for evaluating candidates on unit and integration testing skills.

## Stack

- Node.js 24+
- npm 10+
- NestJS 11
- Jest + Supertest (to be installed and configured by the candidate)

## Setup

```bash
npm install
```

## Run the API

```bash
npm run start:dev
```

API URL: `http://localhost:3000`

## Candidate challenge

This repository intentionally does **not** include a ready-to-run test setup.
The candidate must:

- Configure the testing stack (Jest required, Supertest for HTTP integration tests);
- create test scripts in `package.json`;
- define test file structure;
- implement both unit and integration tests from scratch.

## Project architecture

The project uses a classic 3-layer structure:

- `Controller` (`src/orders/orders.controller.ts`): HTTP input/output and route handling.
- `Service` (`src/orders/orders.service.ts`): business rules and calculations.
- `Repository` (`src/orders/orders.repository.ts`): in-memory persistence (no database).

## Domain overview

The API manages simple order operations:

- Quote order totals.
- Create orders.
- Retrieve orders by id.
- Move orders through a status flow.

### Status flow

Valid transitions:

- `CREATED` -> `PAID` or `CANCELLED`
- `PAID` -> `SHIPPED` or `CANCELLED`
- `SHIPPED` -> `DELIVERED`
- `DELIVERED` -> no transitions
- `CANCELLED` -> no transitions

### Pricing rules implemented in service

- `subtotal = sum(quantity * unitPrice)`.
- Base discount:
  - 10% when subtotal >= 500
  - 5% when subtotal >= 200 and < 500
  - 0% otherwise
- Optional coupon discount:
  - `WELCOME10` => 10%
  - `VIP20` => 20%
- Maximum total discount cap: 40% of subtotal.
- Shipping:
  - `0` when amount after discount >= 300
  - otherwise: `SP/RJ = 15`, `MG/ES = 20`, fallback = `30`
- Tax rate by state:
  - `SP = 18%`, `RJ = 20%`, `MG = 17%`, `ES = 16%`, fallback = `15%`
- Currency values are rounded to 2 decimal places.

## API endpoints

### `POST /orders/quote`

Calculates quote values without creating an order.

Request example:

```json
{
  "state": "SP",
  "couponCode": "WELCOME10",
  "items": [
    { "sku": "NOTEBOOK", "quantity": 1, "unitPrice": 600 },
    { "sku": "MOUSE", "quantity": 1, "unitPrice": 50 }
  ]
}
```

Success response (`201`):

```json
{
  "subtotal": 650,
  "discount": 123.5,
  "shipping": 0,
  "tax": 94.77,
  "total": 621.27
}
```

### `POST /orders`

Creates an order in memory.

Request example:

```json
{
  "customerId": "cust-001",
  "state": "MG",
  "couponCode": "WELCOME10",
  "items": [{ "sku": "ITEM-9", "quantity": 3, "unitPrice": 100 }]
}
```

Success response (`201`) includes order fields such as `id`, `status`, totals, and `createdAt`.

### `GET /orders/:id`

Returns an order by id.

- `200` when found
- `404` when not found

### `PATCH /orders/:id/status`

Updates order status.

Request example:

```json
{
  "status": "PAID"
}
```

Possible responses:

- `200` when transition is valid
- `400` when status is the same as current one
- `404` when order does not exist
- `409` when transition is invalid

## cURL examples (meaningful flows)

Run the API first:

```bash
npm run start:dev
```

### 1) Quote an order

```bash
curl -i -X POST http://localhost:3000/orders/quote \
  -H "Content-Type: application/json" \
  -d '{
    "state": "SP",
    "couponCode": "WELCOME10",
    "items": [
      { "sku": "NOTEBOOK", "quantity": 1, "unitPrice": 600 },
      { "sku": "MOUSE", "quantity": 1, "unitPrice": 50 }
    ]
  }'
```

### 2) Create an order

```bash
curl -i -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust-101",
    "state": "RJ",
    "items": [
      { "sku": "ITEM-1", "quantity": 1, "unitPrice": 220 }
    ]
  }'
```

Save the returned `id` (example: `ord_0001`) for the next commands.

### 3) Fetch created order

```bash
curl -i http://localhost:3000/orders/ord_0001
```

### 4) Move status to PAID

```bash
curl -i -X PATCH http://localhost:3000/orders/ord_0001/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "PAID" }'
```

### 5) Move status to SHIPPED

```bash
curl -i -X PATCH http://localhost:3000/orders/ord_0001/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "SHIPPED" }'
```

### 6) Invalid transition example (expect `409`)

Create a **new** order and do not move it to `PAID` first:

```bash
curl -i -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust-invalid-transition",
    "state": "SP",
    "items": [
      { "sku": "ITEM-ERR", "quantity": 1, "unitPrice": 100 }
    ]
  }'
```

Then use the new id from that response and try to jump directly from `CREATED` to `DELIVERED`:

```bash
curl -i -X PATCH http://localhost:3000/orders/<NEW_CREATED_ORDER_ID>/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "DELIVERED" }'
```

## Assessment guide

Detailed candidate instructions and evaluation criteria are available in `ASSESSMENT.md`.

