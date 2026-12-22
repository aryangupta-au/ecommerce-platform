import { formatAud, type Product } from '../../shared/types';

interface Props {
  product: Product;
  onAdd: (productId: string) => void;
  onOpen: (slug: string) => void;
}

export function ProductCard({ product, onAdd, onOpen }: Props) {
  return (
    <article className="product-card">
      <div className="product-art" aria-hidden="true">{product.name.charAt(0)}</div>
      <p className="product-category">{product.categorySlug}</p>
      <h3>
        <button type="button" className="text-button" onClick={() => onOpen(product.slug)}>
          {product.name}
        </button>
      </h3>
      <p className="product-desc">{product.description}</p>
      <div className="product-row">
        <strong>{formatAud(product.priceCents)}</strong>
        <span className={product.inStock ? 'stock ok' : 'stock out'}>
          {product.inStock ? 'In stock' : 'Out of stock'}
        </span>
      </div>
      <button type="button" disabled={!product.inStock} onClick={() => onAdd(product.id)}>
        Add to cart
      </button>
    </article>
  );
}
