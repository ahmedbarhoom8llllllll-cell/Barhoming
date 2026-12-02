# Barhoming — frontend

React + Vite + TypeScript SPA for the public storefront and the owner dashboard. The source is ready for Cloudflare Pages; the Pages Functions / D1 / R2 / KV backend described in the brief is not part of this frontend deliverable.

## Run it

Node 20+ is required. It is **not installed in this workspace**, so the build has not been executed here.

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run build
```

The app starts empty — no demo products, invoices, suppliers or movements. On first visit to `/admin/login` you create the owner username and password; both can be changed later in `/admin/settings`. This is a frontend guard only; `/api` will issue the real KV session cookie and rate-limit attempts.

## What is built

| Route | Screen |
|---|---|
| `/` | Bilingual landing: hero, categories, featured products, story, contact CTA, product detail modal |
| `/admin/login` | Sign-in with show/hide password and inline errors |
| `/admin` | Dashboard: KPIs, 7-day chart, low stock, recent invoices, 30s polling fallback, CSV export |
| `/admin/products` | Product table + create/edit modal: names, category, featured flag, variants, photo slots |
| `/admin/stock` | Stock-in / adjustment / count wizard with negative-stock block and ledger |
| `/admin/sales` | Invoice list and search |
| `/admin/sales/new` | Fast invoice: piece/carton units, discount, stock validation, serial capture |
| `/admin/invoices/:id/print` | Print-optimised A4 invoice (browser print → Save as PDF) |
| `/admin/returns` | Owner approval / rejection |
| `/admin/suppliers` | Supplier CRUD |
| `/admin/reports` | Daily/monthly filters, KPIs, chart, CSV with UTF-8 BOM, print |
| `/admin/audit` | Audit entries with user, entity, IP, JSON details |
| `/admin/settings` | Store identity, hero copy, dual currency + rate, low-stock default, contact, accent color |

## Design system

- `src/styles/tokens.css` — primitive → semantic → component tokens. The temporary **Glazed Cobalt** world lives here; replace values from settings later without touching components.
- `src/styles/landing.css` — Persuade surface.
- `src/styles/admin.css` — Operate surface, print stylesheet.
- `PRODUCT.md`, `DESIGN.md`, `.impeccable/surfaces/` — durable product and design context.

Arabic is the default; `dir` and `lang` on `<html>` switch with the language toggle, and layout uses logical properties throughout.

## Frontend → API boundary

`src/lib/api.ts` is the only data access layer. Each method is async and currently returns demo data from `src/lib/mock.ts`. Replace each body with `fetch('/api/...')` when the Hono router is in place; no component needs to change.

## Cloudflare setup (when ready)

```bash
wrangler pages project create barhoming
wrangler d1 create barhoming-db
wrangler r2 bucket create barhoming-media
wrangler kv namespace create SESSIONS
# deploy the realtime Durable Object worker, then:
wrangler deploy
```

Secrets (`ADMIN_PASSWORD`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) belong in `wrangler pages secret put`, never in this repo.

## Verification status

Type checking, browser rendering, Lighthouse and visual capture were not run: this environment has no Node/npm, no Python and no runnable build. The interface has not been visually verified — that is the remaining step once Node is available.
