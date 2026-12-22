import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { ProductGrid } from '../components/ProductGrid';
import { SearchBar } from '../components/SearchBar';
import { useProducts } from '../hooks/useProducts';
import type { Category, ProductQuery } from '../../shared/types';

interface Props { onAdd: (id: string) => void; onOpen: (slug: string) => void; }

export function HomePage({ onAdd, onOpen }: Props) {
  const [query, setQuery] = useState<ProductQuery>({ page: 1, pageSize: 12, sort: 'name' });
  const [categories, setCategories] = useState<Category[]>([]);
  const { data, loading, error } = useProducts(query);

  useEffect(() => { api.categories().then((r) => setCategories(r.categories)).catch(() => {}); }, []);

  return (
    <main>
      <section className="hero">
        <h1>Everyday goods, made to last.</h1>
        <p>A fictional Australian demo storefront. Free shipping over A$100, GST included.</p>
      </section>
      <SearchBar query={query} categories={categories} onChange={setQuery} />
      <ProductGrid data={data} loading={loading} error={error} onAdd={onAdd} onOpen={onOpen}
        onPage={(page) => setQuery({ ...query, page })} />
    </main>
  );
}
