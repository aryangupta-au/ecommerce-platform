import assert from 'node:assert/strict';
import test from 'node:test';
import { SHIPPING, startTestServer } from './helpers.js';

test('cart totals include shipping under A$100 and GST component', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  const { json } = await call('POST', '/api/cart/items', {
    token, body: { productId: 'prod_002', quantity: 1 }, // A$49 mug set
  });
  assert.equal(json.cart.subtotalCents, 4900);
  assert.equal(json.cart.shippingCents, 995);
  assert.equal(json.cart.totalCents, 5895);
  assert.equal(json.cart.gstCents, Math.round(5895 / 11));
});

test('free shipping at or over A$100; quantity updates and removal work', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  await call('POST', '/api/cart/items', { token, body: { productId: 'prod_001', quantity: 2 } });
  let cart = (await call('GET', '/api/cart', { token })).json.cart;
  assert.equal(cart.shippingCents, 0); // A$158 subtotal
  cart = (await call('PATCH', '/api/cart/items/prod_001', { token, body: { quantity: 1 } })).json.cart;
  assert.equal(cart.itemCount, 1);
  cart = (await call('DELETE', '/api/cart/items/prod_001', { token })).json.cart;
  assert.equal(cart.items.length, 0);
  assert.equal(cart.totalCents, 0);
});

test('out-of-stock and over-stock additions are refused', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  const out = await call('POST', '/api/cart/items', { token, body: { productId: 'prod_010', quantity: 1 } });
  assert.equal(out.status, 409);
  const over = await call('POST', '/api/cart/items', { token, body: { productId: 'prod_005', quantity: 99 } });
  assert.equal(over.status, 409);
  assert.match(over.json.error.message, /Only 8/);
});

test('checkout reserves stock, clears cart and creates a pending order', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  await call('POST', '/api/cart/items', { token, body: { productId: 'prod_004', quantity: 3 } });
  const { status, json } = await call('POST', '/api/checkout', { token, body: { shipping: SHIPPING } });
  assert.equal(status, 201);
  assert.equal(json.order.status, 'pending_payment');
  assert.equal(json.order.totalCents, 3 * 3500); // free shipping over A$100
  const product = (await call('GET', '/api/products/prod_004')).json.product;
  assert.equal(product.stock, 117);
  assert.equal((await call('GET', '/api/cart', { token })).json.cart.items.length, 0);
});

test('checkout validates the shipping address and empty cart', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  const empty = await call('POST', '/api/checkout', { token, body: { shipping: SHIPPING } });
  assert.equal(empty.status, 400);
  await call('POST', '/api/cart/items', { token, body: { productId: 'prod_002', quantity: 1 } });
  const badPostcode = await call('POST', '/api/checkout', {
    token, body: { shipping: { ...SHIPPING, postcode: 'ABC' } },
  });
  assert.equal(badPostcode.status, 400);
});

test('mock payment approves with 4242 and the order becomes paid', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  await call('POST', '/api/cart/items', { token, body: { productId: 'prod_002', quantity: 1 } });
  const order = (await call('POST', '/api/checkout', { token, body: { shipping: SHIPPING } })).json.order;
  const paid = await call('POST', `/api/orders/${order.id}/pay`, {
    token, body: { method: 'mock-card', cardLast4: '4242' },
  });
  assert.equal(paid.status, 200);
  assert.equal(paid.json.order.status, 'paid');
  assert.equal(paid.json.payment.provider, 'mock');
  assert.equal(paid.json.payment.status, 'approved');
  const again = await call('POST', `/api/orders/${order.id}/pay`, {
    token, body: { method: 'mock-card', cardLast4: '4242' },
  });
  assert.equal(again.status, 409);
});

test('mock payment declines with 0002 and the order stays pending', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const { token } = await registerCustomer();
  await call('POST', '/api/cart/items', { token, body: { productId: 'prod_002', quantity: 1 } });
  const order = (await call('POST', '/api/checkout', { token, body: { shipping: SHIPPING } })).json.order;
  const declined = await call('POST', `/api/orders/${order.id}/pay`, {
    token, body: { method: 'mock-card', cardLast4: '0002' },
  });
  assert.equal(declined.status, 402);
  assert.equal(declined.json.error.code, 'PAYMENT_DECLINED');
  const fetched = (await call('GET', `/api/orders/${order.id}`, { token })).json.order;
  assert.equal(fetched.status, 'pending_payment');
});

test('customers cannot read another customer order', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  const a = await registerCustomer('a@example.com');
  const b = await registerCustomer('b@example.com');
  await call('POST', '/api/cart/items', { token: a.token, body: { productId: 'prod_002', quantity: 1 } });
  const order = (await call('POST', '/api/checkout', { token: a.token, body: { shipping: SHIPPING } })).json.order;
  assert.equal((await call('GET', `/api/orders/${order.id}`, { token: b.token })).status, 403);
  assert.equal((await call('GET', '/api/orders', { token: b.token })).json.orders.length, 0);
});
