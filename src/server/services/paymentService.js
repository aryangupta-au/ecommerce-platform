import { badRequest } from '../utils/errors.js';
import { newId } from '../utils/security.js';

/**
 * MOCK payment gateway — for local development and tests only.
 * It never contacts a bank or payment provider, never moves money, and
 * must never be given real card details. A real deployment would replace
 * this module with a provider integration (for example Stripe) and keep
 * the same interface: charge(order, paymentInput) -> payment record.
 *
 * Deterministic test behaviour:
 *  - method "mock-card" with cardLast4 "0002" simulates a decline.
 *  - any other 4-digit cardLast4 simulates an approval.
 */
export function chargeMock(store, order, { method, cardLast4 }) {
  if (method !== 'mock-card') throw badRequest('Only the mock-card payment method is available in this demo');
  if (!/^\d{4}$/.test(cardLast4 ?? '')) throw badRequest('cardLast4 must be exactly 4 digits (mock gateway: never send a full card number)');
  const declined = cardLast4 === '0002';
  const payment = {
    id: newId('pay'), orderId: order.id, provider: 'mock', method,
    cardLast4, amountCents: order.totalCents, currency: order.currency,
    status: declined ? 'declined' : 'approved',
    reference: `mock_${newId('ref')}`, createdAt: new Date().toISOString(),
  };
  store.payments.push(payment);
  return payment;
}
