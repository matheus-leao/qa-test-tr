import { OrderStatus } from './order-status.enum';

export interface OrderItem {
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface QuoteResult {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface Order extends QuoteResult {
  id: string;
  customerId: string;
  state: string;
  status: OrderStatus;
  items: OrderItem[];
  couponCode?: string;
  createdAt: string;
}

