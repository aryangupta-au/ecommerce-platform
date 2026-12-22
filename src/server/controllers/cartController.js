import { requireUser } from '../middleware/auth.js';
import * as cart from '../services/cartService.js';
import { requireInt, requireObject, requireString } from '../utils/validation.js';

export function getCart(store, req) {
  return { status: 200, body: { cart: cart.cartView(store, requireUser(store, req).id) } };
}
export function addItem(store, req, body) {
  const user = requireUser(store, req);
  requireObject(body);
  const productId = requireString(body, 'productId', { max: 80 });
  const quantity = body.quantity === undefined ? 1 : requireInt(body, 'quantity', { min: 1, max: 99 });
  return { status: 200, body: { cart: cart.addToCart(store, user.id, productId, quantity) } };
}
export function setItem(store, req, body, params) {
  const user = requireUser(store, req);
  requireObject(body);
  const quantity = requireInt(body, 'quantity', { min: 0, max: 99 });
  return { status: 200, body: { cart: cart.setCartQuantity(store, user.id, params.productId, quantity) } };
}
export function removeItem(store, req, _body, params) {
  const user = requireUser(store, req);
  return { status: 200, body: { cart: cart.removeFromCart(store, user.id, params.productId) } };
}
