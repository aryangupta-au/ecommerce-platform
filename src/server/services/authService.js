import { config } from '../config.js';
import { findUserByEmail, findUserById, publicUser } from '../models/userModel.js';
import { conflict, unauthorized } from '../utils/errors.js';
import { hashPassword, newId, newToken, verifyPassword } from '../utils/security.js';

function issueToken(store, user) {
  const token = newToken();
  store.sessions.set(token, { userId: user.id, expiresAt: Date.now() + config.tokenTtlMs });
  return token;
}
export function register(store, { name, email, password }) {
  if (findUserByEmail(store, email)) throw conflict('An account with that email already exists');
  const user = {
    id: newId('usr'), name, email, role: 'customer',
    passwordHash: hashPassword(password), createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  return { user: publicUser(user), token: issueToken(store, user) };
}
export function login(store, { email, password }) {
  const user = findUserByEmail(store, email);
  // Same error for unknown email and wrong password: do not leak which emails exist.
  if (!user || !verifyPassword(password, user.passwordHash)) throw unauthorized('Invalid email or password');
  return { user: publicUser(user), token: issueToken(store, user) };
}
export function userForToken(store, token) {
  const session = token ? store.sessions.get(token) : undefined;
  if (!session || session.expiresAt < Date.now()) return undefined;
  return findUserById(store, session.userId);
}
export function logout(store, token) {
  store.sessions.delete(token);
}
