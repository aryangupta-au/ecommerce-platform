export const config = {
  port: Number(process.env.PORT ?? 3000),
  tokenTtlMs: 1000 * 60 * 60 * 24,
  freeShippingThresholdCents: 10000, // A$100
  shippingFlatCents: 995, // A$9.95
  currency: 'AUD',
};
