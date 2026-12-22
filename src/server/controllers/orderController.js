import { requireUser } from '../middleware/auth.js';
import * as orders from '../services/orderService.js';
import { badRequest } from '../utils/errors.js';
import { requireObject, requireString } from '../utils/validation.js';

function parseShipping(body) {
  requireObject(body);
  const shipping = requireObject(body.shipping ?? {});
  const postcode = requireString(shipping, 'postcode', { min: 4, max: 4 });
  if (!/^\d{4}$/.test(postcode)) throw badRequest('Field "shipping.postcode" must be a 4-digit Australian postcode');
  return {
    fullName: requireString(shipping, 'fullName', { min: 2, max: 80 }),
    addressLine1: requireString(shipping, 'addressLine1', { max: 120 }),
    suburb: requireString(shipping, 'suburb', { max: 60 }),
    state: requireString(shipping, 'state', { min: 2, max: 3 }).toUpperCase(),
    postcode,
  };
}
export function checkout(store, req, body) {
  const user = requireUser(store, req);
  return { status: 201, body: { order: orders.checkout(store, user, parseShipping(body)) } };
}
export function listOrders(store, req) {
  return { status: 200, body: { orders: orders.listOrders(store, requireUser(store, req)) } };
}
export function getOrder(store, req, _body, params) {
  return { status: 200, body: { order: orders.getOrderForUser(store, requireUser(store, req), params.id) } };
}
export function payOrder(store, req, body, params) {
  const user = requireUser(store, req);
  requireObject(body);
  const input = {
    method: requireString(body, 'method', { max: 40 }),
    cardLast4: requireString(body, 'cardLast4', { min: 4, max: 4 }),
  };
  return { status: 200, body: orders.payOrder(store, user, params.id, input) };
}
