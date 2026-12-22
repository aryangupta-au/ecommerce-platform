import type { ProductPage } from '../../shared/types';
import { ProductCard } from './ProductCard';

interface Props {
  data: ProductPage | null;
  loading: boolean;
  error: string | null;
  onAdd: (productId: string) => void;
  onOpen: (slug: string) => void;
  onPage: (page: number) => void;
}

export function ProductGrid({ data, loading, error, onAdd, onOpen, onPage }: Props) {
  if (loading) return <p role="status">Loading products…</p>;
  if (error) return <p role="alert" className="error">{error}</p>;
  if (!data || data.items.length === 0) return <p>No products match those filters.</p>;
  return (
    <section aria-label="Products">
      <p className="muted">{data.total} product{data.total === 1 ? '' : 's'} found</p>
      <div className="product-grid">
        {data.items.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={onAdd} onOpen={onOpen} />
        ))}
      </div>
      <nav className="pagination" aria-label="Product pages">
        <button type="button" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
          Previous
        </button>
        <span>Page {data.page} of {data.totalPages}</span>
        <button type="button" disabled={data.page >= data.totalPages}
          onClick={() => onPage(data.page + 1)}>Next</button>
      </nav>
    </section>
  );
}
