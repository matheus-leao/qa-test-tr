# Practical Assessment - QA Tester (Unit + Integration)

## Scenario

You received a NestJS API with business logic in the service layer and HTTP endpoints in the controller layer.  
Persistence is in-memory on purpose (no database), so the focus is fully on test quality.

## Goal

Improve confidence in the API by implementing high-quality unit and integration tests.

## What you need to deliver

1. Set up the testing environment from scratch:
   - Install and configure Jest.
   - Add Supertest for HTTP integration tests.
   - Define `package.json` scripts for unit and integration test execution.
2. Define your own test strategy:
   - Decide what should be covered with unit tests vs integration tests.
   - Prioritize by risk and business impact.
3. Implement the tests based on your strategy.
4. Add a short note (`TEST_STRATEGY.md`) explaining your decisions.
5. Keep tests readable, deterministic, and maintainable.

## Technical constraints

- Do not add a database.
- Prefer isolated tests with clear setup and assertions.
- If you find a real bug in business logic, document it clearly.
- Do not change business logic only to make tests pass without justification.
- You may create any test folder structure you prefer.

## Functional requirements to understand before testing

### Quote calculation

- Input contains `state`, `items`, and optional `couponCode`.
- `state` must have exactly 2 characters (e.g. `SP`, `RJ`).
- `items` must be an array of objects.
- Each item requires:
  - `sku` as string
  - `quantity` as number, minimum `1`
  - `unitPrice` as number, minimum `0.01`
- Must fail when `items` is empty.
- Supports base discount by subtotal range.
- Supports coupon discount (`WELCOME10` and `VIP20` only).
- Rejects unknown coupons.
- Applies a max discount cap (40% of subtotal).
- Applies shipping and tax rules per state.
- Rounds currency to 2 decimals.

### Order creation

- Creates an order using the same quote logic.
- Initial status must always be `CREATED`.
- Stores data in memory.
- `customerId` is required and minimum length is `3`.

### Order retrieval

- `GET /orders/:id` returns order when present.
- Returns `404` for unknown id.

### Status transitions

Allowed transitions:

- `CREATED` -> `PAID` or `CANCELLED`
- `PAID` -> `SHIPPED` or `CANCELLED`
- `SHIPPED` -> `DELIVERED`
- `DELIVERED` -> none
- `CANCELLED` -> none

Expected behavior:

- Invalid transition => `409`
- Same current status => `400`
- Unknown order => `404`

## API behavior reference

Use this section as a behavior reference, not as a prescriptive test checklist.
You are expected to decide what to validate and at which test level.

### `POST /orders/quote`

- Valid body returns `201` and `{ subtotal, discount, shipping, tax, total }`
- Invalid body returns `400`
- Unknown coupon returns `400`

### `POST /orders`

- Valid body returns `201` with a created order payload
- Invalid body returns `400`

### `GET /orders/:id`

- Existing id returns `200`
- Missing id returns `404`

### `PATCH /orders/:id/status`

- Valid transition returns `200` and updated status
- Invalid transition returns `409`
- Repeated status returns `400`
- Missing id returns `404`
