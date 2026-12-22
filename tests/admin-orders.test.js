import assert from 'node:assert/strict';
import test from 'node:test';
import { SHIPPING, startTestServer } from './helpers.js';

async function paidOrder(call, registerCustomer) {
  const { token } = await registerCustomer();
  await call('POST', '/api/cart/items', { token, body: { productId: 'prod_006', quantity: 1 } });
  const order = (await call('POST', '/api/checkout', { token, body: { shipping: SHIPPING } })).json.order;
  await call('POST', `/api/orders/${order.id}/pay`, { token, body: { method: 'mock-card', cardLast4: '4242' } });
  return order;
}

test('non-admin users cannot use admin endpoints', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  assert.equal((await call('GET', '/api/admin/stats', { token })).status, 403);
  assert.equal((await call('POST', '/api/admin/products', {
    token, body: { name: 'Sneaky', categorySlug: 'home', description: 'x', priceCents: 100, stock: 1 },
  })).status, 403);
});

test('admin can create, update and deactivate products', async (t) => {
  const { call, adminToken } = await startTestServer(t);
  const token = await adminToken();
  const created = await call('POST', '/api/admin/products', {
    token,
    body: { name: 'Bamboo Salad Servers', categorySlug: 'kitchen', description: 'A pair of bamboo servers.', priceCents: 2200, stock: 30, tags: ['bamboo'] },
  });
  assert.equal(created.status, 201);
  assert.equal(created.json.product.slug, 'bamboo-salad-servers');
  const id = created.json.product.id;
  const updated = await call('PATCH', `/api/admin/products/${id}`, { token, body: { priceCents: 1995, stock: 25 } });
  assert.equal(updated.json.product.priceCents, 1995);
  assert.equal(updated.json.product.stock, 25);
  const badCategory = await call('POST', '/api/admin/products', {
    token, body: { name: 'Nowhere Item', categorySlug: 'space', description: 'x', priceCents: 100, stock: 1 },
  });
  assert.equal(badCategory.status, 400);
  await call('DELETE', `/api/admin/products/${id}`, { token });
  assert.equal((await call('GET', `/api/products/${id}`)).status, 404);
});

test('order status flow is enforced end to end', async (t) => {
  const { call, registerCustomer, adminToken } = await startTestServer(t);
  const order = await paidOrder(call, registerCustomer);
  const token = await adminToken();
  const skip = await call('PATCH', `/api/admin/orders/${order.id}/status`, { token, body: { status: 'delivered' } });
  assert.equal(skip.status, 409); // paid -> delivered skips steps
  for (const status of ['processing', 'shipped', 'delivered']) {
    const res = await call('PATCH', `/api/admin/orders/${order.id}/status`, { token, body: { status } });
    assert.equal(res.status, 200);
    assert.equal(res.json.order.status, status);
  }
  const afterEnd = await call('PATCH', `/api/admin/orders/${order.id}/status`, { token, body: { status: 'cancelled' } });
  assert.equal(afterEnd.status, 409);
  const final = (await call('GET', `/api/orders/${order.id}`, { token })).json.order;
  assert.deepEqual(final.statusHistory.map((h) => h.status),
    ['pending_payment', 'paid', 'processing', 'shipped', 'delivered']);
});

test('cancelling an order releases reserved stock', async (t) => {
  const { call, registerCustomer, adminToken } = await startTestServer(t);
  const order = await paidOrder(call, registerCustomer); // 1 candle, stock 60 -> 59
  assert.equal((await call('GET', '/api/products/prod_006')).json.product.stock, 59);
  const token = await adminToken();
  const cancelled = await call('PATCH', `/api/admin/orders/${order.id}/status`, { token, body: { status: 'cancelled' } });
  assert.equal(cancelled.json.order.status, 'cancelled');
  assert.equal((await call('GET', '/api/products/prod_006')).json.product.stock, 60);
});

test('admin stats summarise the store', async (t) => {
  const { call, registerCustomer, adminToken } = await startTestServer(t);
  await paidOrder(call, registerCustomer); // A$29 candle + A$9.95 shipping
  const token = await adminToken();
  const { json } = await call('GET', '/api/admin/stats', { token });
  assert.equal(json.productCount, 12);
  assert.equal(json.orderCount, 1);
  assert.equal(json.revenueCents, 2900 + 995);
  assert.ok(json.lowStock.some((p) => p.id === 'prod_010'));
});

test('unknown routes and malformed JSON get clean errors', async (t) => {
  const { base, call } = await startTestServer(t);
  assert.equal((await call('GET', '/api/nope')).status, 404);
  const response = await fetch(`${base}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{not json',
  });
  assert.equal(response.status, 400);
});
