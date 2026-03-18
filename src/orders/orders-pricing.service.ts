import { BadRequestException, Injectable } from "@nestjs/common";
import { QuoteOrderDto } from "./dto/quote-order.dto";
import { QuoteResult } from "./order.interface";
import {
  ORDERS_BASE_DISCOUNT_RATE_HIGH,
  ORDERS_BASE_DISCOUNT_RATE_MEDIUM,
  ORDERS_BASE_DISCOUNT_THRESHOLD_HIGH,
  ORDERS_BASE_DISCOUNT_THRESHOLD_MEDIUM,
  ORDERS_COUPON_RATE,
  ORDERS_DEFAULT_SHIPPING,
  ORDERS_DEFAULT_TAX_RATE,
  ORDERS_FREE_SHIPPING_THRESHOLD,
  ORDERS_MAX_DISCOUNT_RATE,
  ORDERS_SHIPPING_BY_STATE,
  ORDERS_TAX_RATE_BY_STATE,
} from "./orders.constants";

@Injectable()
export class OrdersPricingService {
  calculateQuote(payload: QuoteOrderDto): QuoteResult {
    if (payload.items.length === 0) {
      throw new BadRequestException("Order must have at least one item.");
    }

    const normalizedState = payload.state.toUpperCase();
    const subtotal = this.roundCurrency(
      payload.items.reduce(
        (acc, item) => acc + item.quantity * item.unitPrice,
        0,
      ),
    );

    const baseDiscountRate =
      subtotal >= ORDERS_BASE_DISCOUNT_THRESHOLD_HIGH
        ? ORDERS_BASE_DISCOUNT_RATE_HIGH
        : subtotal >= ORDERS_BASE_DISCOUNT_THRESHOLD_MEDIUM
          ? ORDERS_BASE_DISCOUNT_RATE_MEDIUM
          : 0;

    const baseDiscount = subtotal * baseDiscountRate;
    const couponDiscount = this.calculateCouponDiscount(
      subtotal - baseDiscount,
      payload.couponCode,
    );
    const rawDiscount = baseDiscount + couponDiscount;
    const maxDiscount = subtotal * ORDERS_MAX_DISCOUNT_RATE;
    const discount = this.roundCurrency(Math.min(rawDiscount, maxDiscount));

    const amountAfterDiscount = subtotal - discount;
    const shipping = this.calculateShipping(
      normalizedState,
      amountAfterDiscount,
    );
    const taxableAmount = amountAfterDiscount + shipping;
    const taxRate =
      ORDERS_TAX_RATE_BY_STATE[normalizedState] ?? ORDERS_DEFAULT_TAX_RATE;
    const tax = this.roundCurrency(taxableAmount * taxRate);
    const total = this.roundCurrency(taxableAmount + tax);

    return {
      subtotal,
      discount,
      shipping,
      tax,
      total,
    };
  }

  protected calculateCouponDiscount(
    amount: number,
    couponCode?: string,
  ): number {
    if (!couponCode) {
      return 0;
    }

    const normalizedCoupon = couponCode.trim().toUpperCase();
    const discountRate = ORDERS_COUPON_RATE[normalizedCoupon];
    if (!discountRate) {
      throw new BadRequestException(`Coupon ${couponCode} is invalid.`);
    }

    return amount * discountRate;
  }

  protected calculateShipping(
    state: string,
    amountAfterDiscount: number,
  ): number {
    if (amountAfterDiscount >= ORDERS_FREE_SHIPPING_THRESHOLD) {
      return 0;
    }

    return ORDERS_SHIPPING_BY_STATE[state] ?? ORDERS_DEFAULT_SHIPPING;
  }

  private roundCurrency(value: number): number {
    return Number(value.toFixed(2));
  }
}
