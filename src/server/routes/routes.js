import * as admin from '../controllers/adminController.js';
import * as auth from '../controllers/authController.js';
import * as cart from '../controllers/cartController.js';
import * as orders from '../controllers/orderController.js';
import * as products from '../controllers/productController.js';

/** Route table: [method, path pattern, handler]. ":name" segments become params. */
export const routes = [
  ['GET', '/health', () => ({ status: 200, body: { ok: true, service: 'ecommerce-platform' } })],
  ['GET', '/api/categories', products.listCategories],
  ['GET', '/api/products', products.listProducts],
  ['GET', '/api/products/:id', products.getProduct],
  ['POST', '/api/auth/register', auth.register],
  ['POST', '/api/auth/login', auth.login],
  ['GET', '/api/auth/me', auth.me],
  ['POST', '/api/auth/logout', auth.logout],
  ['GET', '/api/cart', cart.getCart],
  ['POST', '/api/cart/items', cart.addItem],
  ['PATCH', '/api/cart/items/:productId', cart.setItem],
  ['DELETE', '/api/cart/items/:productId', cart.removeItem],
  ['POST', '/api/checkout', orders.checkout],
  ['GET', '/api/orders', orders.listOrders],
  ['GET', '/api/orders/:id', orders.getOrder],
  ['POST', '/api/orders/:id/pay', orders.payOrder],
  ['GET', '/api/admin/stats', admin.stats],
  ['POST', '/api/admin/products', admin.createProduct],
  ['PATCH', '/api/admin/products/:id', admin.updateProduct],
  ['DELETE', '/api/admin/products/:id', admin.deleteProduct],
  ['GET', '/api/admin/orders', admin.listOrders],
  ['PATCH', '/api/admin/orders/:id/status', admin.updateOrderStatus],
];

export function matchRoute(method, pathname) {
  for (const [routeMethod, pattern, handler] of routes) {
    if (routeMethod !== method) continue;
    const patternParts = pattern.split('/').filter(Boolean);
    const pathParts = pathname.split('/').filter(Boolean);
    if (patternParts.length !== pathParts.length) continue;
    const params = {};
    let matched = true;
    patternParts.forEach((part, i) => {
      if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(pathParts[i]);
      else if (part !== pathParts[i]) matched = false;
    });
    if (matched) return { handler, params };
  }
  return null;
}
