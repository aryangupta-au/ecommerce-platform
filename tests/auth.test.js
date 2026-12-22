import assert from 'node:assert/strict';
import test from 'node:test';
import { startTestServer } from './helpers.js';

test('register returns a token and never exposes the password hash', async (t) => {
  const { call } = await startTestServer(t);
  const { status, json } = await call('POST', '/api/auth/register', {
    body: { name: 'New Person', email: 'New@Example.com', password: 'LongEnough123' },
  });
  assert.equal(status, 201);
  assert.equal(json.user.email, 'new@example.com');
  assert.equal(json.user.role, 'customer');
  assert.equal(json.user.passwordHash, undefined);
  assert.ok(json.token.length > 20);
  const me = await call('GET', '/api/auth/me', { token: json.token });
  assert.equal(me.json.user.email, 'new@example.com');
});

test('duplicate email and weak password are rejected', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  await registerCustomer();
  const dup = await call('POST', '/api/auth/register', {
    body: { name: 'Copy Cat', email: 'shopper@example.com', password: 'LongEnough123' },
  });
  assert.equal(dup.status, 409);
  const weak = await call('POST', '/api/auth/register', {
    body: { name: 'Weak Pass', email: 'weak@example.com', password: 'short' },
  });
  assert.equal(weak.status, 400);
});

test('login works; wrong password and unknown email share one error', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  await registerCustomer();
  const ok = await call('POST', '/api/auth/login', {
    body: { email: 'shopper@example.com', password: 'LongEnough123' },
  });
  assert.equal(ok.status, 200);
  for (const body of [
    { email: 'shopper@example.com', password: 'WrongPassword1' },
    { email: 'ghost@example.com', password: 'LongEnough123' },
  ]) {
    const res = await call('POST', '/api/auth/login', { body });
    assert.equal(res.status, 401);
    assert.match(res.json.error.message, /Invalid email or password/);
  }
});

test('protected routes require a token; logout invalidates it', async (t) => {
  const { call, registerCustomer } = await startTestServer(t);
  assert.equal((await call('GET', '/api/cart')).status, 401);
  const { token } = await registerCustomer();
  assert.equal((await call('GET', '/api/cart', { token })).status, 200);
  assert.equal((await call('POST', '/api/auth/logout', { token, body: {} })).status, 200);
  assert.equal((await call('GET', '/api/cart', { token })).status, 401);
});
