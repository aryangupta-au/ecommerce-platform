import { findProduct, listCategories, publicProduct, queryProducts } from '../models/productModel.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';
import { newId } from '../utils/security.js';

export const getCategories = (store) => listCategories(store);

export function getProducts(store, filters) {
  const result = queryProducts(store, filters);
  return { ...result, items: result.items.map(publicProduct) };
}
export function getProduct(store, idOrSlug) {
  const product = findProduct(store, idOrSlug);
  if (!product || !product.active) throw notFound('Product not found');
  return publicProduct(product);
}
function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
export function createProduct(store, input) {
  if (!store.categories.some((c) => c.slug === input.categorySlug)) {
    throw badRequest(`Unknown category "${input.categorySlug}"`);
  }
  const slug = input.slug ?? slugify(input.name);
  if (store.products.some((p) => p.slug === slug)) throw conflict(`A product with slug "${slug}" already exists`);
  const product = { id: newId('prod'), slug, active: true, tags: [], ...input };
  store.products.push(product);
  return publicProduct(product);
}
export function updateProduct(store, id, patch) {
  const product = findProduct(store, id);
  if (!product) throw notFound('Product not found');
  if (patch.categorySlug && !store.categories.some((c) => c.slug === patch.categorySlug)) {
    throw badRequest(`Unknown category "${patch.categorySlug}"`);
  }
  Object.assign(product, patch);
  return publicProduct(product);
}
export function deactivateProduct(store, id) {
  const product = findProduct(store, id);
  if (!product) throw notFound('Product not found');
  product.active = false; // soft delete: order history keeps its product reference
  return publicProduct(product);
}
