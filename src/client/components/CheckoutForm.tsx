import { useState, type FormEvent } from 'react';
import type { ShippingAddress } from '../../shared/types';

interface Props {
  busy: boolean;
  error: string | null;
  onSubmit: (shipping: ShippingAddress, cardLast4: string) => void;
}

const STATES = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];

export function CheckoutForm({ busy, error, onSubmit }: Props) {
  const [form, setForm] = useState<ShippingAddress>({
    fullName: '', addressLine1: '', suburb: '', state: 'VIC', postcode: '',
  });
  const [cardLast4, setCardLast4] = useState('4242');
  const set = (field: keyof ShippingAddress) =>
    (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit(form, cardLast4);
  }

  return (
    <form className="checkout-form" onSubmit={submit}>
      <h2>Delivery details</h2>
      <label>Full name<input required value={form.fullName} onChange={set('fullName')} /></label>
      <label>Street address<input required value={form.addressLine1} onChange={set('addressLine1')} /></label>
      <label>Suburb<input required value={form.suburb} onChange={set('suburb')} /></label>
      <label>State
        <select value={form.state} onChange={set('state')}>
          {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <label>Postcode
        <input required inputMode="numeric" pattern="[0-9]{4}" value={form.postcode}
          onChange={set('postcode')} />
      </label>
      <h2>Mock payment</h2>
      <p className="muted">
        Demo only: enter the last four digits of a pretend card.
        4242 approves, 0002 declines. Never enter a real card number.
      </p>
      <label>Card last 4 digits
        <input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
          value={cardLast4} onChange={(e) => setCardLast4(e.target.value)} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Placing order…' : 'Place order and pay (mock)'}</button>
    </form>
  );
}
