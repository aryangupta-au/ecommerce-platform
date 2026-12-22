import * as products from '../services/productService.js';
import { parsePagination, parsePriceCents } from '../utils/validation.js';

export function listCategories(store) {
  return { status: 200, body: { categories: products.getCategories(store) } };
}
export function listProducts(store, _req, _body, params, query) {
  const { page, pageSize } = parsePagination(query);
  const result = products.getProducts(store, {
    search: query.get('search') ?? undefined,
    category: query.get('category') ?? undefined,
    minPriceCents: parsePriceCents(query, 'minPrice'),
    maxPriceCents: parsePriceCents(query, 'maxPrice'),
    sort: query.get('sort') ?? 'name',
    page, pageSize,
  });
  return { status: 200, body: result };
}
export function getProduct(store, _req, _body, params) {
  return { status: 200, body: { product: products.getProduct(store, params.id) } };
}
