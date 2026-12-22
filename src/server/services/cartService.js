import { config } from '../config.js';
import { clearCart, getCartMap } from '../models/cartModel.js';
import { findProduct } from '../models/productModel.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';
import { totalsFor } from '../utils/money.js';

export function cartView(store, userId) {
  const cart = getCartMap(store, userId);
  const items = [];
  for (const [productId, quantity] of cart) {
    const product = findProduct(store, productId);
    if (!product) continue;
    items.push({
      productId, slug: product.slug, name: product.name, quantity,
      unitPriceCents: product.priceCents, lineTotalCents: product.priceCents * quantity,
    });
  }
  return { items, itemCount: items.reduce((n, i) => n + i.quantity, 0), ...totalsFor(items, config) };
}
function requirePurchasable(store, productId, quantity) {
  const product = findProduct(store, productId);
  if (!product || !product.active) throw notFound('Product not found');
  if (quantity > product.stock) {
    throw conflict(product.stock === 0 ? `"${product.name}" is out of stock` : `Only ${product.stock} of "${product.name}" in stock`);
  }
  return product;
}
export function addToCart(store, userId, productId, quantity) {
  const cart = getCartMap(store, userId);
  const next = (cart.get(productId) ?? 0) + quantity;
  requirePurchasable(store, productId, next);
  cart.set(productId, next);
  return cartView(store, userId);
}
export function setCartQuantity(store, userId, productId, quantity) {
  const cart = getCartMap(store, userId);
  if (quantity === 0) cart.delete(productId);
  else { requirePurchasable(store, productId, quantity); cart.set(productId, quantity); }
  return cartView(store, userId);
}
export function removeFromCart(store, userId, productId) {
  getCartMap(store, userId).delete(productId);
  return cartView(store, userId);
}
export { clearCart };
export function requireNonEmptyCart(store, userId) {
  const view = cartView(store, userId);
  if (view.items.length === 0) throw badRequest('Cart is empty');
  for (const item of view.items) requirePurchasable(store, item.productId, item.quantity);
  return view;
}
