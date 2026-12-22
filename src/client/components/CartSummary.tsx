import { formatAud, type Cart } from '../../shared/types';

interface Props {
  cart: Cart;
  onSetQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export function CartSummary({ cart, onSetQuantity, onRemove }: Props) {
  if (cart.items.length === 0) return <p>Your cart is empty.</p>;
  return (
    <section aria-label="Cart contents">
      <table className="cart-table">
        <thead><tr><th>Item</th><th>Quantity</th><th>Line total</th><th /></tr></thead>
        <tbody>
          {cart.items.map((item) => (
            <tr key={item.productId}>
              <td>{item.name}<br /><span className="muted">{formatAud(item.unitPriceCents)} each</span></td>
              <td>
                <button type="button" aria-label={`Decrease ${item.name}`}
                  onClick={() => onSetQuantity(item.productId, item.quantity - 1)}>−</button>
                <span className="qty">{item.quantity}</span>
                <button type="button" aria-label={`Increase ${item.name}`}
                  onClick={() => onSetQuantity(item.productId, item.quantity + 1)}>+</button>
              </td>
              <td>{formatAud(item.lineTotalCents)}</td>
              <td><button type="button" onClick={() => onRemove(item.productId)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="totals">
        <div><dt>Subtotal</dt><dd>{formatAud(cart.subtotalCents)}</dd></div>
        <div><dt>Shipping</dt><dd>{cart.shippingCents === 0 ? 'Free' : formatAud(cart.shippingCents)}</dd></div>
        <div><dt>Total (GST included)</dt><dd>{formatAud(cart.totalCents)}</dd></div>
        <div className="muted"><dt>GST component</dt><dd>{formatAud(cart.gstCents)}</dd></div>
      </dl>
      {cart.shippingCents > 0 && (
        <p className="muted">Free shipping on orders of A$100 or more.</p>
      )}
    </section>
  );
}
