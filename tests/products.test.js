import assert from 'node:assert/strict';
import test from 'node:test';
import { startTestServer } from './helpers.js';

test('health endpoint responds', async (t) => {
  const { call } = await startTestServer(t);
  const { status, json } = await call('GET', '/health');
  assert.equal(status, 200);
  assert.equal(json.ok, true);
});

test('catalogue lists seeded products with pagination', async (t) => {
  const { call } = await startTestServer(t);
  const page1 = await call('GET', '/api/products?page=1&pageSize=5');
  assert.equal(page1.status, 200);
  assert.equal(page1.json.items.length, 5);
  assert.equal(page1.json.total, 12);
  assert.equal(page1.json.totalPages, 3);
  const page3 = await call('GET', '/api/products?page=3&pageSize=5');
  assert.equal(page3.json.items.length, 2);
});

test('search, category and price filters narrow results', async (t) => {
  const { call } = await startTestServer(t);
  const search = await call('GET', '/api/products?search=candle');
  assert.deepEqual(search.json.items.map((p) => p.slug), ['soy-candle-eucalyptus']);
  const kitchen = await call('GET', '/api/products?category=kitchen');
  assert.equal(kitchen.json.total, 3);
  assert.ok(kitchen.json.items.every((p) => p.categorySlug === 'kitchen'));
  const cheap = await call('GET', '/api/products?maxPrice=30&sort=price-asc');
  assert.ok(cheap.json.items.every((p) => p.priceCents <= 3000));
  const prices = cheap.json.items.map((p) => p.priceCents);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
});

test('product detail by slug and 404 for unknown product', async (t) => {
  const { call } = await startTestServer(t);
  const ok = await call('GET', '/api/products/linen-throw-blanket');
  assert.equal(ok.status, 200);
  assert.equal(ok.json.product.priceCents, 7900);
  assert.equal(ok.json.product.inStock, true);
  const missing = await call('GET', '/api/products/no-such-thing');
  assert.equal(missing.status, 404);
  assert.equal(missing.json.error.code, 'NOT_FOUND');
});

test('categories include product counts', async (t) => {
  const { call } = await startTestServer(t);
  const { json } = await call('GET', '/api/categories');
  assert.equal(json.categories.length, 4);
  assert.equal(json.categories.find((c) => c.slug === 'kitchen').productCount, 3);
});

test('invalid price filter is rejected', async (t) => {
  const { call } = await startTestServer(t);
  const { status } = await call('GET', '/api/products?minPrice=-5');
  assert.equal(status, 400);
});
