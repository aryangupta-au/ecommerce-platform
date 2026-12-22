import { userForToken } from '../services/authService.js';
import { forbidden, unauthorized } from '../utils/errors.js';

export function bearerToken(req) {
  const header = req.headers.authorization ?? '';
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : null;
}
export function requireUser(store, req) {
  const user = userForToken(store, bearerToken(req));
  if (!user) throw unauthorized('A valid bearer token is required');
  return user;
}
export function requireAdmin(store, req) {
  const user = requireUser(store, req);
  if (user.role !== 'admin') throw forbidden('Admin access required');
  return user;
}
