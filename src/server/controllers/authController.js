import { publicUser } from '../models/userModel.js';
import * as auth from '../services/authService.js';
import { requireEmail, requireObject, requireString } from '../utils/validation.js';
import { bearerToken, requireUser } from '../middleware/auth.js';

export function register(store, _req, body) {
  requireObject(body);
  const input = {
    name: requireString(body, 'name', { min: 2, max: 80 }),
    email: requireEmail(body),
    password: requireString(body, 'password', { min: 10, max: 128 }),
  };
  return { status: 201, body: auth.register(store, input) };
}
export function login(store, _req, body) {
  requireObject(body);
  return { status: 200, body: auth.login(store, { email: requireEmail(body), password: requireString(body, 'password', { max: 128 }) }) };
}
export function me(store, req) {
  return { status: 200, body: { user: publicUser(requireUser(store, req)) } };
}
export function logout(store, req) {
  requireUser(store, req);
  auth.logout(store, bearerToken(req));
  return { status: 200, body: { ok: true } };
}
