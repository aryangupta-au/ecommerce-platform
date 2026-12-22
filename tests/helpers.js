import { createApp } from '../src/server/app.js';
import { createStore } from '../src/server/store.js';

/** Start an isolated server on an ephemeral port with fresh seed data. */
export async function startTestServer(t) {
  const server = createApp(createStore());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function call(method, path, { body, token } = {}) {
    const response = await fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return { status: response.status, json: await response.json() };
  }
  async function registerCustomer(email = 'shopper@example.com') {
    const { json } = await call('POST', '/api/auth/register', {
      body: { name: 'Test Shopper', email, password: 'LongEnough123' },
    });
    return json;
  }
  async function adminToken() {
    const { json } = await call('POST', '/api/auth/login', {
      body: { email: 'admin@example.com', password: 'AdminDemo123!' },
    });
    return json.token;
  }
  return { base, call, registerCustomer, adminToken };
}

export const SHIPPING = {
  fullName: 'Test Shopper', addressLine1: '12 Example Street',
  suburb: 'Fitzroy', state: 'VIC', postcode: '3065',
};
