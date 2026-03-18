import { BadRequestException } from "@nestjs/common";
import { OrdersPricingService } from "../../orders/orders-pricing.service";

describe("OrdersPricingService", () => {
  let service: OrdersPricingService;

  beforeEach(() => {
    service = new OrdersPricingService();
  });

  describe("calculateQuote", () => {
    const testCases = [
      {
        state: "SP",
        subtotal: 199,
        discount: 0,
        shipping: 15,
        tax: 38.52,
        total: 252.52,
      },
      {
        state: "SP",
        subtotal: 200,
        discount: 10,
        shipping: 15,
        tax: 36.9,
        total: 241.9,
      },
      {
        state: "SP",
        subtotal: 500,
        discount: 50,
        shipping: 0,
        tax: 81,
        total: 531,
      },
    ];

    test.each(testCases)(
      `should calculate quote with base discount, coupon and free shipping in $state`,
      ({ state, subtotal, discount, shipping, tax, total }) => {
        // Arrange
        const payload = {
          state: state,
          items: [{ sku: "fake product", quantity: 1, unitPrice: subtotal }],
        };

        // Act
        const quote = service.calculateQuote(payload);

        // Assert
        expect(quote.subtotal).toBe(subtotal);
        expect(quote.discount).toBe(discount);
        expect(quote.shipping).toBe(shipping);
        expect(quote.tax).toBe(tax);
        expect(quote.total).toBe(total);
      },
    );
  });

  describe("VerifyExceptions", () => {
    it("should throw BadRequestException for empty items", () => {
      // Arrange
      const payload = { state: "SP", items: [] };

      // Act & Assert
      expect(() => service.calculateQuote(payload as any)).toThrow(
        BadRequestException,
      );
    });

    it("should throw BadRequestException for invalid coupon", () => {
      // Arrange
      const payload = {
        state: "SP",
        couponCode: "INVALID",
        items: [{ sku: "ITEM", quantity: 1, unitPrice: 300 }],
      };

      // Act & Assert
      expect(() => service.calculateQuote(payload as any)).toThrow(
        BadRequestException,
      );
    });
  });

  describe("calculateCouponDiscount", () => {
    it("should return 0 when there is no coupon code", () => {
      const discount = (service as any).calculateCouponDiscount(100, undefined);
      expect(discount).toBe(0);
    });

    it("should apply coupon rate for valid coupon code", () => {
      const discount = (service as any).calculateCouponDiscount(
        100,
        "WELCOME10",
      );
      expect(discount).toBeCloseTo(10); // 10% coupon
    });

    it("should throw BadRequestException for invalid coupon code", () => {
      expect(() =>
        (service as any).calculateCouponDiscount(200, "INVALID"),
      ).toThrow(BadRequestException);
    });
  });

  describe("calculateShipping", () => {
    it("should return free shipping when amount after discount reaches threshold", () => {
      const shipping = (service as any).calculateShipping("SP", 300);
      expect(shipping).toBe(0);
    });

    const shippingTestCases = [
      { state: "SP", expectedShipping: 15 },
      { state: "RJ", expectedShipping: 15 },
      { state: "MG", expectedShipping: 20 },
      { state: "ES", expectedShipping: 20 },
      { state: "DF", expectedShipping: 30 },
    ];

    test.each(shippingTestCases)(
      "should return state-specific shipping when under free shipping threshold",
      ({ state, expectedShipping }) => {
        const shipping = (service as any).calculateShipping(state, 299);
        expect(shipping).toBe(expectedShipping);
      },
    );
  });
});
