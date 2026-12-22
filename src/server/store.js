import { seedCategories, seedProducts, seedUsers } from './seed.js';

/**
 * In-memory data store used by the zero-dependency runnable core.
 * The model layer talks to this store through small functions, so swapping
 * in PostgreSQL (see database/schema.sql) means replacing the models only.
 */
export function createStore() {
  return {
    categories: structuredClone(seedCategories),
    products: structuredClone(seedProducts),
    users: seedUsers(),
    sessions: new Map(), // token -> { userId, expiresAt }
    carts: new Map(), // userId -> Map(productId -> quantity)
    orders: [],
    payments: [],
  };
}
