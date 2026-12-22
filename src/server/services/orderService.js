import { allOrders, findOrder, ordersForUser } from '../models/orderModel.js';
import { findProduct } from '../models/productModel.js';
import { ApiError, badRequest, conflict, forbidden, notFound } from '../utils/errors.js';
import { newId } from '../utils/security.js';
import { clearCart, requireNonEmptyCart } from './cartService.js';
import { chargeMock } from './paymentService.js';

/** Allowed order status transitions. Anything else is rejected with 409. */
export const STATUS_FLOW = {
  pending_payment: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function checkout(store, user, shipping) {
  const cart = requireNonEmptyCart(store, user.id);
  const order = {
    id: newId('ord'), userId: user.id, status: 'pending_payment',
    items: cart.items.map((i) => ({ ...i })),
    subtotalCents: cart.subtotalCents, shippingCents: cart.shippingCents,
    gstCents: cart.gstCents, totalCents: cart.totalCents, currency: cart.currency,
    shipping, paymentId: null,
    statusHistory: [{ status: 'pending_payment', at: new Date().toISOString() }],
    createdAt: new Date().toISOString(),
  };
  // Reserve stock at checkout so two customers cannot buy the last item.
  for (const item of order.items) findProduct(store, item.productId).stock -= item.quantity;
  store.orders.push(order);
  clearCart(store, user.id);
  return order;
}

function transition(store, order, next) {
  if (!STATUS_FLOW[order.status].includes(next)) {
    throw conflict(`Order cannot move from "${order.status}" to "${next}"`);
  }
  if (next === 'cancelled') {
    for (const item of order.items) {
      const product = findProduct(store, item.productId);
      if (product) product.stock += item.quantity; // release reserved stock
    }
  }
  order.status = next;
  order.statusHistory.push({ status: next, at: new Date().toISOString() });
  return order;
}

export function payOrder(store, user, orderId, paymentInput) {
  const order = getOrderForUser(store, user, orderId);
  if (order.status !== 'pending_payment') throw conflict(`Order is "${order.status}" and cannot be paid`);
  const payment = chargeMock(store, order, paymentInput);
  if (payment.status === 'declined') {
    throw new ApiError(402, 'PAYMENT_DECLINED',
      'Mock payment was declined (test card ending 0002). No money was moved.');
  }
  order.paymentId = payment.id;
  return { order: transition(store, order, 'paid'), payment };
}

export function getOrderForUser(store, user, orderId) {
  const order = findOrder(store, orderId);
  if (!order) throw notFound('Order not found');
  if (user.role !== 'admin' && order.userId !== user.id) throw forbidden('That order belongs to another customer');
  return order;
}
export const listOrders = (store, user) =>
  (user.role === 'admin' ? allOrders(store) : ordersForUser(store, user.id).slice().reverse());

export function updateOrderStatus(store, orderId, next) {
  const order = findOrder(store, orderId);
  if (!order) throw notFound('Order not found');
  if (!Object.hasOwn(STATUS_FLOW, next)) throw badRequest(`Unknown status "${next}"`);
  if (next === 'paid') throw badRequest('Orders become "paid" only through the payment endpoint');
  return transition(store, order, next);
}
