import { OrderStatus } from "./order-status.enum";

export const ORDERS_DEFAULT_SHIPPING = 30;
export const ORDERS_DEFAULT_TAX_RATE = 0.15;
export const ORDERS_FREE_SHIPPING_THRESHOLD = 300;
export const ORDERS_MAX_DISCOUNT_RATE = 0.4;
export const ORDERS_BASE_DISCOUNT_THRESHOLD_MEDIUM = 200;
export const ORDERS_BASE_DISCOUNT_RATE_MEDIUM = 0.05;
export const ORDERS_BASE_DISCOUNT_THRESHOLD_HIGH = 500;
export const ORDERS_BASE_DISCOUNT_RATE_HIGH = 0.1;

export const ORDERS_SHIPPING_BY_STATE: Readonly<Record<string, number>> = {
  SP: 15,
  RJ: 15,
  MG: 20,
  ES: 20,
};

export const ORDERS_TAX_RATE_BY_STATE: Readonly<Record<string, number>> = {
  SP: 0.18,
  RJ: 0.2,
  MG: 0.17,
  ES: 0.16,
};

export const ORDERS_COUPON_RATE: Readonly<Record<string, number>> = {
  WELCOME10: 0.1,
  VIP20: 0.2,
};

export const ORDERS_ALLOWED_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  [OrderStatus.CREATED]: [OrderStatus.PAID, OrderStatus.CANCELLED],
  [OrderStatus.PAID]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};
