export function listCategories(store) {
  return store.categories.map((c) => ({
    ...c,
    productCount: store.products.filter((p) => p.active && p.categorySlug === c.slug).length,
  }));
}
export function findProduct(store, idOrSlug) {
  return store.products.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
}
export function queryProducts(store, { search, category, minPriceCents, maxPriceCents, sort, page, pageSize, includeInactive = false }) {
  let items = store.products.filter((p) => includeInactive || p.active);
  if (category) items = items.filter((p) => p.categorySlug === category);
  if (minPriceCents !== undefined) items = items.filter((p) => p.priceCents >= minPriceCents);
  if (maxPriceCents !== undefined) items = items.filter((p) => p.priceCents <= maxPriceCents);
  if (search) {
    const term = search.toLowerCase();
    items = items.filter((p) => [p.name, p.description, ...p.tags].join(' ').toLowerCase().includes(term));
  }
  const sorters = {
    'price-asc': (a, b) => a.priceCents - b.priceCents,
    'price-desc': (a, b) => b.priceCents - a.priceCents,
    name: (a, b) => a.name.localeCompare(b.name),
    newest: (a, b) => b.id.localeCompare(a.id),
  };
  items = [...items].sort(sorters[sort] ?? sorters.name);
  const total = items.length;
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
export function publicProduct(product) {
  return { ...product, inStock: product.stock > 0 };
}
