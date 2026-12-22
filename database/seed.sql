-- Fictional seed data matching src/server/seed.js (local development only).
INSERT INTO categories (slug, name) VALUES
  ('home', 'Home & Living'), ('kitchen', 'Kitchen'),
  ('outdoors', 'Outdoors'), ('wellness', 'Wellness')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (slug, name, category_id, description, price_cents, stock, tags)
SELECT v.slug, v.name, c.id, v.description, v.price_cents, v.stock, v.tags
FROM (VALUES
  ('linen-throw-blanket', 'Linen Throw Blanket', 'home', 'A breathable woven throw for the couch or the end of the bed.', 7900, 24, ARRAY['blanket','linen']),
  ('ceramic-mug-set', 'Ceramic Mug Set of Four', 'kitchen', 'Four stoneware mugs with a matte glaze, dishwasher safe.', 4900, 40, ARRAY['mug','ceramic']),
  ('insulated-drink-bottle', 'Insulated Drink Bottle 750 ml', 'outdoors', 'Double-wall stainless bottle that keeps drinks cold on long walks.', 3500, 120, ARRAY['bottle','hiking']),
  ('soy-candle-eucalyptus', 'Soy Candle — Eucalyptus', 'home', 'Hand-poured soy candle with a eucalyptus and lemon myrtle scent.', 2900, 60, ARRAY['candle','scent']),
  ('yoga-mat-cork', 'Cork Yoga Mat', 'wellness', 'A 5 mm cork-top mat with natural grip that improves with moisture.', 6900, 30, ARRAY['yoga','exercise'])
) AS v(slug, name, category_slug, description, price_cents, stock, tags)
JOIN categories c ON c.slug = v.category_slug
ON CONFLICT (slug) DO NOTHING;
-- Demo users are created by the application seed (scrypt hashes are generated
-- at runtime), so no password hashes are committed here.
