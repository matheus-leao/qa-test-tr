import { BadRequestException } from '@nestjs/common';
import { OrdersPricingService } from '../../orders/orders-pricing.service';

describe('OrdersPricingService', () => {
  let service: OrdersPricingService;

  beforeEach(() => {
    service = new OrdersPricingService();
  });

  it('should calculate quote with base discount, coupon and free shipping in SP', () => {
    // Arrange
    const payload = {
      state: 'SP',
      couponCode: 'WELCOME10',
      items: [
        { sku: 'NOTEBOOK', quantity: 1, unitPrice: 600 },
        { sku: 'MOUSE', quantity: 1, unitPrice: 50 }
      ]
    };

    // Act
    const quote = service.calculateQuote(payload);

    // Assert
    expect(quote.subtotal).toBe(650);
    expect(quote.discount).toBe(123.5);
    expect(quote.shipping).toBe(0);
    expect(quote.tax).toBe(94.77);
    expect(quote.total).toBe(621.27);
  });

  it('should apply no discount for subtotal below threshold and add default shipping/tax', () => {
    // Arrange
    const payload = {
      state: 'XY',
      items: [{ sku: 'ITEM', quantity: 2, unitPrice: 50 }]
    };

    // Act
    const quote = service.calculateQuote(payload);

    // Assert
    expect(quote.subtotal).toBe(100);
    expect(quote.discount).toBe(0);
    expect(quote.shipping).toBe(30);
    expect(quote.tax).toBe(19.5); // (100 + 30) * 0.15
    expect(quote.total).toBe(149.5);
  });

  it('should throw BadRequestException for empty items', () => {
    // Arrange
    const payload = { state: 'SP', items: [] };

    // Act & Assert
    expect(() => service.calculateQuote(payload as any)).toThrow(BadRequestException);
  });

  it('should throw BadRequestException for invalid coupon', () => {
    // Arrange
    const payload = {
      state: 'SP',
      couponCode: 'INVALID',
      items: [{ sku: 'ITEM', quantity: 1, unitPrice: 300 }]
    };

    // Act & Assert
    expect(() => service.calculateQuote(payload as any)).toThrow(BadRequestException);
  });
});
