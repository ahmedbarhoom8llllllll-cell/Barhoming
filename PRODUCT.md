# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript SPA on Cloudflare Pages, with Hono Pages Functions for `/api`. Deploy target is the Cloudflare free plan. Node/npm is not installed in this workspace, so the source has not been built or run here.

## Users

- Owner: one account, working from a single branch with one warehouse. Manages catalogue, stock, cash sales, returns, reports and settings. `role` is kept for future staff.
- Store visitors: browse a featured-only showcase, then contact the shop to order. No cart, no checkout.

## Product Purpose

A single-store home-goods operation (cups, kettles, many SKUs) that keeps inventory, cash sales, returns and reporting honest, while presenting a small curated front window to customers. Success means stock never goes negative, every quantity change is auditable, and the owner can close a day from the dashboard.

## Positioning

One stock ledger drives quantity, valuation and audit; sales are transactional and cash-only; the public site deliberately shows featured items only and routes to a human conversation instead of a cart.

## Operating Context

- Sales staff sell in pieces or cartons; cartons convert to base units via `factor_to_base`.
- Stock-in is manual, records a supplier, and recalculates weighted-average cost.
- Reorder alerts come from per-variant levels with a store-wide default.
- Some variants carry serial numbers with no expiry dates.
- Invoices are printed from the browser; thermal 80mm is a later template.
- Reports export as CSV with a UTF-8 BOM for correct Arabic in Excel.
- Returns are restocked only after owner approval.
- Arabic is the default language with RTL layout; English is a toggle.

## Capabilities and Constraints

- Frontend scope of this build: landing page, login, dashboard, products, stock, sales, invoice print, returns, suppliers, reports, audit log, settings.
- Cloudflare free plan: D1, R2, KV, and one Durable Object for live dashboard broadcasts; 30-second polling fallback.
- Demo auth guard in the frontend (`owner` / `owner123`); real KV session cookies and rate limiting belong to `/api`.
- Currency is dual by default: Syrian Pound (SYP) primary with a USD equivalent; editable in settings.
- Serial tracking is in scope for this release.
- Contact number, logo and colors are owner-editable in settings; current values are placeholders.

## Brand Commitments

Name: برهومنز / Barhoming. No supplied logo, palette or voice. Temporary visual identity is recorded in DESIGN.md and must remain replaceable from admin settings.

## Evidence on Hand

The locked requirements table, D1 schema, page map, milestone table and free-plan budget supplied in the brief. No real product photography, customer quotes, address or phone number were provided; none are invented as claims. The product still lifes are authored SVG placeholders.

## Product Principles

1. Every quantity change passes through one ledger.
2. Block negative stock before accepting a sale.
3. Show only what is real: featured items, verified stock, actual totals.
4. Keep the storefront bilingual and direction-correct.
5. Let the owner change identity and contact details without code changes.

## Accessibility & Inclusion

Arabic RTL by default, English LTR toggle, visible focus rings, labelled controls, tabular numerals for financial data, reduced-motion support, and touch targets of at least 44px.
