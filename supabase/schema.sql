-- PruneSEO — Supabase schema
-- Run in the Supabase SQL editor (or: supabase db push).
-- RLS: users only see their own rows. Waitlist allows public insert only.

create extension if not exists "pgcrypto";

-- Profiles: one row per auth user.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  agency_name text,
  plan text default 'trial',
  trial_ends_at timestamptz,
  created_at timestamptz default now()
);

-- Stores a user connected (Shopify / WooCommerce / GSC metadata only — never store raw tokens in plain text in production; use Vault/encrypted columns).
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  platform text not null check (platform in ('shopify', 'woocommerce')),
  domain text,
  sku_count integer default 0,
  created_at timestamptz default now()
);

-- Product snapshots from a scan.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sku text,
  url text,
  price numeric,
  clicks_90d integer default 0,
  impressions_90d integer default 0,
  position numeric,
  index_status text,
  orders_90d integer default 0,
  revenue_90d numeric default 0,
  internal_links integer default 0,
  backlinks integer default 0,
  desc_words integer default 0,
  duplicate_group text,
  scanned_at timestamptz default now()
);

-- One disposition per product per scan.
create table if not exists public.dispositions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  disposition text not null check (disposition in ('Keep','Enrich','Merge','Redirect','Noindex-Draft','Delete')),
  evidence jsonb default '[]'::jsonb,
  redirect_to text,
  status text not null default 'suggested' check (status in ('suggested','approved','applied','undone')),
  created_at timestamptz default now()
);

-- Full history log (approvals, applies, undos, deletes).
create table if not exists public.action_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  store_id uuid references public.stores(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  action text not null,
  product_name text,
  detail text,
  created_at timestamptz default now()
);

-- Website audits: one row per real audit a user runs (from /api/audit).
-- Saved by the signed-in user's browser after a successful audit.
create table if not exists public.audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null,
  final_url text,
  score integer not null,
  grade text not null,
  title text,
  word_count integer default 0,
  checks jsonb default '[]'::jsonb,
  audited_at timestamptz default now()
);

-- Waitlist / checkout-interest (public insert only; no public read).
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  plan text,
  source text,
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.dispositions enable row level security;
alter table public.action_history enable row level security;
alter table public.audits enable row level security;
alter table public.waitlist enable row level security;

create policy "users see own profile" on public.profiles for all using (auth.uid() = id);
create policy "users manage own stores" on public.stores for all using (auth.uid() = user_id);
create policy "users manage own products" on public.products for all using (auth.uid() = user_id);
create policy "users manage own dispositions" on public.dispositions for all using (auth.uid() = user_id);
create policy "users see own history" on public.action_history for all using (auth.uid() = user_id);
create policy "users manage own audits" on public.audits for all using (auth.uid() = user_id);
create policy "anyone can join waitlist" on public.waitlist for insert with check (true);
create policy "nobody reads waitlist publicly" on public.waitlist for select using (false);

-- Auto-create a profile on signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, trial_ends_at)
  values (new.id, new.email, now() + interval '14 days')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
