# E-commerce Platform

![E-commerce Platform banner](assets/banner.svg)

A full-stack e-commerce application built by **Aryan Gupta**: a product
catalogue with search and filtering, a per-customer cart, checkout with
Australian address validation, an order lifecycle with an enforced status
flow, an admin area for catalogue and order management, and a clearly
labelled **mock** payment gateway.

The storefront brand ("Wattle & Co."), every product, price and account in
the seed data are fictional examples created for this project.

![Storefront mockup](assets/storefront-mockup.svg)

## Highlights

- **Catalogue** — search, category filter, price range, four sort orders and
  pagination (`GET /api/products?search=candle&category=home&maxPrice=50`).
- **Cart** — add, update and remove items with live stock checks; totals in
  integer cents (AUD), free shipping at A$100+, GST component shown
  (prices are GST-inclusive, so GST is 1/11 of the total).
- **Checkout and orders** — stock is reserved at checkout; orders move
  through `pending_payment → paid → processing → shipped → delivered`
  (or `cancelled`, which releases the reserved stock). Illegal transitions
  are rejected, and every change is recorded in the status history.
- **Mock payments** — no real gateway, no real money, no card numbers.
  The demo accepts only the last four digits of a pretend card:
  `4242` approves and `0002` declines, so both paths are testable.
- **Auth** — registration and login with scrypt password hashing
  (per-user salt, constant-time comparison) and bearer-token sessions.
  Customers can only see their own orders; admin routes check the role.
- **Admin** — create, update and deactivate (soft-delete) products,
  advance order statuses, and view store statistics including low stock.
- **Validation everywhere** — request bodies, query parameters, Australian
  postcodes, quantities and prices are checked before they reach services,
  and errors come back in one consistent JSON shape.

## Architecture

![Architecture diagram](assets/architecture.svg)

```text
src/
  client/            React-style TypeScript frontend
    api/client.ts    Typed API client (bearer token handling, error type)
    components/      Header, ProductCard, SearchBar, CartSummary, …
    hooks/           useProducts, useCart, useAuth
    pages/           Home, Product, Cart, Checkout, Orders, Login, Admin
    App.tsx          Route shell tying pages, auth and cart together
  shared/types.ts    API contracts shared by client and server
  server/            Node API — zero npm dependencies (built-in http)
    routes/          Route table and matcher
    controllers/     Parse and validate input, shape responses
    services/        Business rules (auth, cart, orders, mock payments)
    models/          Data access (swap this layer for PostgreSQL)
    middleware/      Bearer-token auth and admin role checks
    utils/           Money, security, validation, HTTP helpers
    seed.js          Fictional demo catalogue and accounts
database/
  schema.sql         PostgreSQL schema: products, categories, users,
                     carts, cart_items, orders, order_items, payments,
                     order_status_history (foreign keys, checks, indexes)
  seed.sql           Matching fictional seed rows
tests/               node:test suite against the real HTTP API
```

### Why the runnable core is plain Node

The frontend and shared contracts are TypeScript (`.ts` / `.tsx`, strict
`tsconfig.json`). The server core is written in dependency-free Node
JavaScript using only built-in modules (`node:http`, `node:crypto`), so
`npm start` and `npm test` work on a clean machine with nothing to install.
The layered structure (routes → controllers → services → models) is the
same shape a TypeScript server would use; the model layer is deliberately
thin so it can be replaced with PostgreSQL queries against
`database/schema.sql` without touching services or controllers.

## Running it

Requirements: Node.js 20 or newer. No `npm install` needed for the API.

```bash
npm start          # API on http://localhost:3000
npm test           # full HTTP test suite (node:test)
npm run dev        # API with auto-restart on file changes
```

Try it:

```bash
curl http://localhost:3000/health
curl "http://localhost:3000/api/products?category=kitchen&sort=price-asc"
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","password":"CustomerDemo123!"}'
```

### Fictional demo accounts (local seed data only)

| Role     | Email                | Password           |
| -------- | -------------------- | ------------------ |
| Admin    | `admin@example.com`  | `AdminDemo123!`    |
| Customer | `customer@example.com` | `CustomerDemo123!` |

These exist only in the in-memory seed for local development and tests.
Remove or replace them before any real deployment.

### Frontend

`src/client` is a React + TypeScript single-page app (`index.html` entry).
It is source-complete — components, pages, hooks and a typed API client —
and is meant to be served by a standard React toolchain (for example Vite)
that proxies `/api` to the Node server. It is not bundled in this repo, so
there is no build output to go stale.

### Docker

```bash
docker compose up --build
```

This starts the API on port 3000 and PostgreSQL 16 on port 5432,
initialising the database from `database/schema.sql` and
`database/seed.sql`. The compose file uses a local-development-only
database password; set a real secret through your deployment environment
for anything beyond your own machine. Note the demo API itself still runs
on the in-memory store — the database service demonstrates the production
persistence design described below.

## API reference

All responses are JSON. Errors use
`{ "error": { "code": "...", "message": "..." } }`.
Authenticated routes expect `Authorization: Bearer <token>`.

| Method | Path | Auth | Purpose |
| ------ | ---- | ---- | ------- |
| GET | `/health` | — | Service health check |
| GET | `/api/categories` | — | Categories with product counts |
| GET | `/api/products` | — | Search/filter/sort/paginate the catalogue |
| GET | `/api/products/:id` | — | Product by id or slug |
| POST | `/api/auth/register` | — | Create account, returns token |
| POST | `/api/auth/login` | — | Log in, returns token |
| GET | `/api/auth/me` | Customer | Current user |
| POST | `/api/auth/logout` | Customer | Invalidate token |
| GET | `/api/cart` | Customer | Cart with totals |
| POST | `/api/cart/items` | Customer | Add item (`productId`, `quantity`) |
| PATCH | `/api/cart/items/:productId` | Customer | Set quantity (0 removes) |
| DELETE | `/api/cart/items/:productId` | Customer | Remove item |
| POST | `/api/checkout` | Customer | Create order from cart |
| GET | `/api/orders` | Customer | Own orders (admin: all) |
| GET | `/api/orders/:id` | Customer | One order |
| POST | `/api/orders/:id/pay` | Customer | Pay via mock gateway |
| GET | `/api/admin/stats` | Admin | Counts, revenue, low stock |
| POST | `/api/admin/products` | Admin | Create product |
| PATCH | `/api/admin/products/:id` | Admin | Update product |
| DELETE | `/api/admin/products/:id` | Admin | Deactivate product |
| GET | `/api/admin/orders` | Admin | All orders |
| PATCH | `/api/admin/orders/:id/status` | Admin | Advance order status |

Product query parameters: `search`, `category`, `minPrice`, `maxPrice`
(dollars), `sort` (`name`, `price-asc`, `price-desc`, `newest`), `page`,
`pageSize`.

## Design decisions

- **Money as integer cents.** No floating-point prices anywhere; formatting
  happens only at the edges (`formatAud`).
- **Stock reserved at checkout, released on cancellation.** Two customers
  cannot both buy the last item, and cancelled orders return stock.
- **Order items snapshot name and price**, so catalogue edits never rewrite
  order history (mirrored in the SQL schema).
- **Soft-delete for products** (`active = false`) for the same reason.
- **One login error for unknown email and wrong password**, so the API does
  not reveal which emails are registered.
- **Mock gateway behind a small interface** (`chargeMock` in
  `paymentService.js`). A real provider integration would replace that one
  module; orders and payments already record provider, reference and
  last-four-digits only.

## Tests

`npm test` runs 24 tests with the built-in `node:test` runner. Each test
starts the real server on an ephemeral port with fresh seed data and talks
to it over HTTP — covering catalogue filtering and pagination, auth
(including hash non-exposure and token invalidation), cart totals and
shipping thresholds, stock rules, checkout, mock payment approval and
decline, order ownership, the full status flow, cancellation stock
release, and admin permissions.

## Honest limitations

- The demo server keeps data **in memory**; restarting resets it to the
  seed. `database/schema.sql` is the production persistence design, and
  the model layer is where PostgreSQL queries would slot in.
- Payments are **mock only**. Connecting a real provider, handling
  webhooks, refunds and PCI obligations are out of scope here.
- Sessions are opaque bearer tokens held server-side; a production system
  would add expiry rotation, rate limiting and email verification.
- The frontend is not bundled or deployed from this repo (see above).

## Licence

MIT — see [LICENSE](LICENSE).
