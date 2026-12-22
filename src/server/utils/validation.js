import { badRequest } from './errors.js';

export function requireObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw badRequest('JSON object body required');
  return body;
}
export function requireString(body, field, { min = 1, max = 500 } = {}) {
  const value = body[field];
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw badRequest(`Field "${field}" must be a string of ${min}-${max} characters`);
  }
  return value.trim();
}
export function optionalString(body, field, { max = 1000 } = {}) {
  if (body[field] === undefined) return undefined;
  return requireString(body, field, { min: 0, max });
}
export function requireEmail(body) {
  const email = requireString(body, 'email', { max: 254 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw badRequest('Field "email" must be a valid email address');
  return email;
}
export function requireInt(body, field, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const value = body[field];
  if (!Number.isInteger(value) || value < min || value > max) {
    throw badRequest(`Field "${field}" must be an integer between ${min} and ${max}`);
  }
  return value;
}
export function optionalInt(body, field, opts) {
  return body[field] === undefined ? undefined : requireInt(body, field, opts);
}
export function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.get('page') ?? '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(query.get('pageSize') ?? '12', 10) || 12));
  return { page, pageSize };
}
export function parsePriceCents(query, field) {
  const raw = query.get(field);
  if (raw === null) return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) throw badRequest(`Query "${field}" must be a non-negative number (dollars)`);
  return Math.round(value * 100);
}
