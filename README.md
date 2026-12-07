# PruneSEO — Catalog SEO Pruner for Shopify + WooCommerce

Find dead products. Keep what ranks. Grow what sells.

PruneSEO joins **Google Search Console** data (clicks, impressions, index status) with **sales/orders** and **internal links** for every product, then gives each product one clear action: **Keep, Enrich, Merge, Redirect, Noindex/Draft, or Delete** — with a short reason in plain English. A human approves everything. Nothing auto-deletes. Every action has Undo, and before/after tracking proves the result.

## Who it is for

- Ecommerce SEO agencies managing many stores
- USA/UK stores with 500–10,000 products (Shopify + WooCommerce)

## What is different from dead-stock tools?

Dead-stock tools (Dead Stock Radar, PruneKit, Driftclear, GhostStock) only look at sales and suggest discounts. PruneSEO also looks at Google traffic and index status — so a slow seller that ranks is protected, and a dead page that Google still lists gets a redirect instead of a 404.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run start
```

Copy `.env.example` to `.env.local` and fill in Supabase + Google OAuth values to leave demo mode. **Without env vars the app runs in clearly-labelled Demo Mode** with a 24-product sample store (localStorage only, no data leaves the browser).

## Pricing

- Single Store — $49/mo (1 store)
- Growth — $99/mo (3 stores)
- Agency — $199/mo (10 stores + white-label)
- 14-day free trial, no card. 20% off with yearly billing.

Billing is **not live yet** — checkout buttons collect email + plan into the waitlist ("We'll email you when billing opens"). No Stripe keys are included.

## What needs real credentials (not included)

- **Google Search Console OAuth** — `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- **Shopify** — store domain + access token from a Shopify app
- **WooCommerce** — site URL + REST API consumer key/secret (`ck_…` / `cs_…`)
- **Supabase** — `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (schema in `supabase/schema.sql`)

## Tech

Next.js 14.2 App Router + TypeScript + Tailwind CSS, Supabase Auth (`@supabase/supabase-js`, `@supabase/ssr`), recharts (SSR-safe via dynamic import).
