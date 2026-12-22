import { createServer } from 'node:http';
import { matchRoute } from './routes/routes.js';
import { createStore } from './store.js';
import { notFound } from './utils/errors.js';
import { handleError, readJsonBody, sendJson } from './utils/http.js';

/**
 * Build the HTTP server. Accepts a store so tests can run isolated
 * instances on ephemeral ports against fresh seed data.
 */
export function createApp(store = createStore()) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const match = matchRoute(req.method, url.pathname);
      if (!match) throw notFound(`No route for ${req.method} ${url.pathname}`);
      const body = ['POST', 'PATCH', 'PUT'].includes(req.method) ? await readJsonBody(req) : {};
      const { status, body: payload } = await match.handler(store, req, body, match.params, url.searchParams);
      sendJson(res, status, payload);
    } catch (error) {
      handleError(res, error);
    }
  });
}
