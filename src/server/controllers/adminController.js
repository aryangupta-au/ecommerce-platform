import { requireAdmin } from '../middleware/auth.js';
import * as orderService from '../services/orderService.js';
import * as productService from '../services/productService.js';
import { optionalInt, optionalString, requireInt, requireObject, requireString } from '../utils/validation.js';
import { badRequest } from '../utils/errors.js';

function productInput(body, { partial = false } = {}) {
  requireObject(body);
  const input = {};
  const str = (field, opts) => (partial ? optionalString(body, field, opts) : requireString(body, field, opts));
  const int = (field, opts) => (partial ? optionalInt(body, field, opts) : requireInt(body, field, opts));
  const assign = (key, value) => { if (value !== undefined) input[key] = value; };
  assign('name', str('name', { min: 2, max: 120 }));
  assign('categorySlug', str('categorySlug', { max: 60 }));
  assign('description', str('description', { max: 2000 }));
  assign('priceCents', int('priceCents', { min: 1, max: 10_000_000 }));
  assign('stock', int('stock', { min: 0, max: 1_000_000 }));
  if (body.tags !== undefined) {
    if (!Array.isArray(body.tags) || body.tags.some((t) => typeof t !== 'string')) throw badRequest('Field "tags" must be an array of strings');
    input.tags = body.tags.slice(0, 10);
  }
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') throw badRequest('Field "active" must be a boolean');
    input.active = body.active;
  }
  return input;
}
export function createProduct(store, req, body) {
  requireAdmin(store, req);
  return { status: 201, body: { product: productService.createProduct(store, productInput(body)) } };
}
export function updateProduct(store, req, body, params) {
  requireAdmin(store, req);
  return { status: 200, body: { product: productService.updateProduct(store, params.id, productInput(body, { partial: true })) } };
}
export function deleteProduct(store, req, _body, params) {
  requireAdmin(store, req);
  return { status: 200, body: { product: productService.deactivateProduct(store, params.id) } };
}
export function listOrders(store, req) {
  const admin = requireAdmin(store, req);
  return { status: 200, body: { orders: orderService.listOrders(store, admin) } };
}
export function updateOrderStatus(store, req, body, params) {
  requireAdmin(store, req);
  requireObject(body);
  const status = requireString(body, 'status', { max: 40 });
  return { status: 200, body: { order: orderService.updateOrderStatus(store, params.id, status) } };
}
export function stats(store, req) {
  requireAdmin(store, req);
  const paid = store.orders.filter((o) => !['pending_payment', 'cancelled'].includes(o.status));
  return {
    status: 200,
    body: {
      productCount: store.products.filter((p) => p.active).length,
      orderCount: store.orders.length,
      revenueCents: paid.reduce((sum, o) => sum + o.totalCents, 0),
      lowStock: store.products.filter((p) => p.active && p.stock <= 5).map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
    },
  };
}
