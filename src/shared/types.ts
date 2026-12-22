/** Shared API contracts between the React-style client and the Node API. */

export type Role = 'customer' | 'admin';
export type OrderStatus =
  | 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Category { id: string; slug: string; name: string; productCount: number; }

export interface Product {
  id: string; slug: string; name: string; categorySlug: string;
  description: string; priceCents: number; stock: number;
  tags: string[]; active: boolean; inStock: boolean;
}

export interface User { id: string; name: string; email: string; role: Role; createdAt: string; }

export interface CartItem {
  productId: string; slug: string; name: string; quantity: number;
  unitPriceCents: number; lineTotalCents: number;
}

export interface MoneyTotals {
  subtotalCents: number; shippingCents: number; totalCents: number;
  gstCents: number; currency: string;
}

export interface Cart extends MoneyTotals { items: CartItem[]; itemCount: number; }

export interface ShippingAddress {
  fullName: string; addressLine1: string; suburb: string; state: string; postcode: string;
}

export interface Order extends MoneyTotals {
  id: string; userId: string; status: OrderStatus; items: CartItem[];
  shipping: ShippingAddress; paymentId: string | null;
  statusHistory: { status: OrderStatus; at: string }[]; createdAt: string;
}

export interface Payment {
  id: string; orderId: string; provider: string; method: string;
  cardLast4: string; amountCents: number; currency: string;
  status: 'approved' | 'declined'; reference: string; createdAt: string;
}

export interface ProductQuery {
  search?: string; category?: string; minPrice?: number; maxPrice?: number;
  sort?: 'name' | 'price-asc' | 'price-desc' | 'newest'; page?: number; pageSize?: number;
}

export interface ProductPage {
  items: Product[]; total: number; page: number; pageSize: number; totalPages: number;
}

export interface ApiErrorBody { error: { code: string; message: string; details?: unknown }; }

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment',
  paid: 'Paid',
  processing: 'Preparing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function formatAud(cents: number): string {
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(cents / 100);
}
