import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { formatAud, type Product } from '../../shared/types';

interface Props { slug: string; onAdd: (id: string, qty: number) => void; onBack: () => void; }

export function ProductPage({ slug, onAdd, onBack }: Props) {
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.product(slug).then((r) => setProduct(r.product))
      .catch((e: Error) => setError(e.message));
  }, [slug]);

  if (error) return <main><p role="alert" className="error">{error}</p></main>;
  if (!product) return <main><p role="status">Loading…</p></main>;
  return (
    <main className="product-detail">
      <button type="button" className="text-button" onClick={onBack}>← Back to shop</button>
      <div className="product-art large" aria-hidden="true">{product.name.charAt(0)}</div>
      <p className="product-category">{product.categorySlug}</p>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p><strong>{formatAud(product.priceCents)}</strong> · {product.inStock ? `${product.stock} in stock` : 'Out of stock'}</p>
      <label>Quantity
        <input type="number" min="1" max={Math.max(1, product.stock)} value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))} />
      </label>
      <button type="button" disabled={!product.inStock}
        onClick={() => onAdd(product.id, quantity)}>Add to cart</button>
      {product.tags.length > 0 && <p className="muted">Tags: {product.tags.join(', ')}</p>}
    </main>
  );
}
