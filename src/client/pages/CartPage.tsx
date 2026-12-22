import { CartSummary } from '../components/CartSummary';
import type { Cart } from '../../shared/types';

interface Props {
  cart: Cart | null;
  signedIn: boolean;
  onSetQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
  onSignIn: () => void;
}

export function CartPage({ cart, signedIn, onSetQuantity, onRemove, onCheckout, onSignIn }: Props) {
  if (!signedIn) {
    return <main><h1>Cart</h1><p>Sign in to view your cart.</p>
      <button type="button" onClick={onSignIn}>Sign in</button></main>;
  }
  if (!cart) return <main><p role="status">Loading cart…</p></main>;
  return (
    <main>
      <h1>Your cart</h1>
      <CartSummary cart={cart} onSetQuantity={onSetQuantity} onRemove={onRemove} />
      {cart.items.length > 0 && (
        <button type="button" className="primary" onClick={onCheckout}>Proceed to checkout</button>
      )}
    </main>
  );
}
