import type { Category, ProductQuery } from '../../shared/types';

interface Props {
  query: ProductQuery;
  categories: Category[];
  onChange: (query: ProductQuery) => void;
}

export function SearchBar({ query, categories, onChange }: Props) {
  const update = (patch: Partial<ProductQuery>) => onChange({ ...query, ...patch, page: 1 });
  return (
    <form className="search-bar" role="search" onSubmit={(e) => e.preventDefault()}>
      <label>
        Search
        <input type="search" value={query.search ?? ''} placeholder="Blanket, mug, gift…"
          onChange={(e) => update({ search: e.target.value })} />
      </label>
      <label>
        Category
        <select value={query.category ?? ''} onChange={(e) => update({ category: e.target.value || undefined })}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name} ({c.productCount})</option>
          ))}
        </select>
      </label>
      <label>
        Max price (A$)
        <input type="number" min="0" step="1" value={query.maxPrice ?? ''}
          onChange={(e) => update({ maxPrice: e.target.value ? Number(e.target.value) : undefined })} />
      </label>
      <label>
        Sort
        <select value={query.sort ?? 'name'}
          onChange={(e) => update({ sort: e.target.value as ProductQuery['sort'] })}>
          <option value="name">Name</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="newest">Newest</option>
        </select>
      </label>
    </form>
  );
}
