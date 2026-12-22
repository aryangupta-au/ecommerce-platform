/** Money is always integer cents (AUD). Prices include GST. */
export function formatAud(cents) {
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(cents / 100);
}
/** GST component of a GST-inclusive amount (10% GST => 1/11 of total). */
export function gstComponentCents(inclusiveCents) {
  return Math.round(inclusiveCents / 11);
}
export function totalsFor(items, config) {
  const subtotalCents = items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
  const shippingCents = subtotalCents === 0 || subtotalCents >= config.freeShippingThresholdCents
    ? 0 : config.shippingFlatCents;
  const totalCents = subtotalCents + shippingCents;
  return { subtotalCents, shippingCents, totalCents, gstCents: gstComponentCents(totalCents), currency: config.currency };
}
