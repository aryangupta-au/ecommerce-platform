import { hashPassword } from './utils/security.js';

/**
 * Fictional seed data for local development and tests only.
 * Product names, prices and the demo accounts below are invented examples,
 * not a real store catalogue and not real credentials.
 */
export const seedCategories = [
  { id: 'cat_home', slug: 'home', name: 'Home & Living' },
  { id: 'cat_kitchen', slug: 'kitchen', name: 'Kitchen' },
  { id: 'cat_outdoors', slug: 'outdoors', name: 'Outdoors' },
  { id: 'cat_wellness', slug: 'wellness', name: 'Wellness' },
];

const p = (id, slug, name, categorySlug, priceCents, stock, description, tags) =>
  ({ id, slug, name, categorySlug, priceCents, stock, description, tags, active: true });

export const seedProducts = [
  p('prod_001', 'linen-throw-blanket', 'Linen Throw Blanket', 'home', 7900, 24, 'A breathable woven throw for the couch or the end of the bed.', ['blanket', 'linen', 'cosy']),
  p('prod_002', 'ceramic-mug-set', 'Ceramic Mug Set of Four', 'kitchen', 4900, 40, 'Four stoneware mugs with a matte glaze, dishwasher safe.', ['mug', 'ceramic', 'coffee']),
  p('prod_003', 'cast-iron-skillet', 'Cast Iron Skillet 26 cm', 'kitchen', 8900, 15, 'Pre-seasoned cast iron skillet suitable for induction and campfire cooking.', ['pan', 'cooking']),
  p('prod_004', 'insulated-drink-bottle', 'Insulated Drink Bottle 750 ml', 'outdoors', 3500, 120, 'Double-wall stainless bottle that keeps drinks cold on long walks.', ['bottle', 'hiking']),
  p('prod_005', 'canvas-weekender-bag', 'Canvas Weekender Bag', 'outdoors', 12900, 8, 'A sturdy canvas carry-on sized bag with a separate shoe pocket.', ['bag', 'travel']),
  p('prod_006', 'soy-candle-eucalyptus', 'Soy Candle — Eucalyptus', 'home', 2900, 60, 'Hand-poured soy candle with a eucalyptus and lemon myrtle scent.', ['candle', 'scent']),
  p('prod_007', 'yoga-mat-cork', 'Cork Yoga Mat', 'wellness', 6900, 30, 'A 5 mm cork-top mat with natural grip that improves with moisture.', ['yoga', 'exercise']),
  p('prod_008', 'herbal-tea-collection', 'Herbal Tea Collection', 'wellness', 2400, 85, 'Six small-batch herbal blends, 10 bags each, caffeine free.', ['tea', 'gift']),
  p('prod_009', 'oak-serving-board', 'Oak Serving Board', 'kitchen', 5900, 18, 'Solid oak board finished with food-safe oil, 40 by 25 cm.', ['board', 'entertaining']),
  p('prod_010', 'merino-beanie', 'Merino Wool Beanie', 'outdoors', 3900, 0, 'A soft merino beanie for cold mornings. Currently out of stock in the seed data.', ['wool', 'winter']),
  p('prod_011', 'desk-lamp-timber', 'Timber Desk Lamp', 'home', 9900, 12, 'A warm LED desk lamp with a solid timber stem and dimmer switch.', ['lamp', 'desk']),
  p('prod_012', 'bath-salts-gift-set', 'Bath Salts Gift Set', 'wellness', 3400, 45, 'Three jars of mineral bath salts with native botanical scents.', ['bath', 'gift']),
];

export function seedUsers() {
  return [
    {
      id: 'usr_admin', name: 'Demo Admin', email: 'admin@example.com', role: 'admin',
      // Fictional local-demo account only. Change/remove before any real deployment.
      passwordHash: hashPassword('AdminDemo123!'),
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr_demo', name: 'Demo Customer', email: 'customer@example.com', role: 'customer',
      passwordHash: hashPassword('CustomerDemo123!'),
      createdAt: new Date().toISOString(),
    },
  ];
}
