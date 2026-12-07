# PruneSEO — Catalog SEO Pruner for Shopify + WooCommerce

Find dead products. Keep what ranks. Grow what sells.

PruneSEO joins **Google Search Console** data (clicks, impressions, index status) with **sales/orders** and **internal links** for every product, then gives each product one clear action: **Keep, Enrich, Merge, Redirect, Noindex/Draft, or Delete** — with a short reason in plain English. A human approves everything. Nothing auto-deletes. Every action has Undo, and before/after tracking proves the result.

## Who it is for

- Ecommerce SEO agencies managing many stores
- USA/UK stores with 500–10,000 products (Shopify + WooCommerce)

## What is different from dead-stock tools?

Dead-stock tools (Dead Stock Radar, PruneKit, Driftclear, GhostStock) only look at sales and suggest discounts. PruneSEO also looks at Google traffic and index status — so a slow seller that ranks is protected, and a dead page that Google still lists gets a redirect instead of a 404.

## Real website audit — no demo data

`/audit` is a REAL audit. Paste any website link and `app/api/audit/route.ts` fetches
that live page server-side (10s timeout, browser user-agent, max 2 MB HTML, http/https
only, private/local addresses blocked) and scores it 0–100 across 13 checks: title,
meta description, H1, heading structure, word count, images + alt text, internal links,
canonical, viewport, Open Graph, charset, favicon, robots meta. Every number comes from
the fetched page. Invalid URLs, unreachable sites, timeouts and non-HTML links return an
honest error — never a made-up score. No API key, no paid service.

## Design — Maya Web Studio look (reference design Md picked)

Pale blue page (`#F2F8FF`), warm cream bands (`#FFF9EC`), navy text (`#0E2A47`),
bright blue pill buttons (`#2563EB`), sunny yellow accents (`#FFC531`), Caveat
script words for the cheerful headline accents, dark navy footer. No purple /
violet / indigo anywhere. Dispositions read clearly on the light background:
Keep forest green, Enrich amber, Merge teal, Redirect sky blue, Noindex/Draft
warm grey, Delete red.

## Real login — Supabase Auth

`/login` and `/signup` use real Supabase Auth (email + password, plus
**Continue with Google** via `supabase.auth.signInWithOAuth`). When the Supabase env
vars are missing, both pages say so honestly — "Login is not connected yet" — and the
buttons are disabled. No demo account, no fake logged-in user, ever. When Supabase is
connected, a signed-in user sees their own audit history on the dashboard (`/app`),
and each audit they run is saved to the `public.audits` table (see `supabase/schema.sql`).
Run the schema in the Supabase SQL editor to create that table. Audits run without
logging in are never stored.

- **Forgot password** — `/forgot-password` sends a Supabase reset email; the link goes
  to `/auth/callback`, which hands a recovery session to `/auth/reset-password`, where
  the new password is set. Expired/used links show a plain error and a fresh-link button.
- **Google sign-in needs the Google provider enabled** in Supabase Auth settings
  (Authentication → Providers → Google, with a Google Cloud OAuth client). Until that
  is enabled, the button shows Supabase's plain error ("provider is not enabled") —
  it is not claimed to work end-to-end. The trial day shown in the app header and
  dashboard is counted from the real account signup date, never hardcoded.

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
