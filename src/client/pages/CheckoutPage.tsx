import { useState } from 'react';
import { api } from '../api/client';
import { CartSummary } from '../components/CartSummary';
import { CheckoutForm } from '../components/CheckoutForm';
import type { Cart, Order, ShippingAddress } from '../../shared/types';

interface Props { cart: Cart | null; onComplete: (order: Order) => void; }

export function CheckoutPage({ cart, onComplete }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(shipping: ShippingAddress, cardLast4: string) {
    setBusy(true); setError(null);
    try {
      const { order } = await api.checkout(shipping);
      const paid = await api.payOrder(order.id, cardLast4);
      onComplete(paid.order);
    } catch (e) {
      setError((e as Error).message);
    } finally { setBusy(false); }
  }

  if (!cart || cart.items.length === 0) return <main><h1>Checkout</h1><p>Your cart is empty.</p></main>;
  return (
    <main>
      <h1>Checkout</h1>
      <CartSummary cart={cart} onSetQuantity={() => {}} onRemove={() => {}} />
      <CheckoutForm busy={busy} error={error} onSubmit={submit} />
    </main>
  );
}
