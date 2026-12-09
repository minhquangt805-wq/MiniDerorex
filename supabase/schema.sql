-- DecoreX production database schema.
-- Run this once in the Supabase SQL editor before configuring Vercel.

create table if not exists public.decorex_users (
  id text primary key,
  email text not null,
  username text not null,
  name text not null,
  phone text not null,
  address text not null default '',
  role text not null check (role in ('admin', 'customer')),
  password_salt text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists decorex_users_email_unique
  on public.decorex_users (lower(email));
create unique index if not exists decorex_users_phone_unique
  on public.decorex_users (phone);
create unique index if not exists decorex_users_normalized_phone_unique
  on public.decorex_users (regexp_replace(phone, '[^0-9]', '', 'g'));

create table if not exists public.decorex_orders (
  order_code text primary key,
  idempotency_key text not null unique,
  user_id text not null,
  user_email text not null default '',
  status text not null check (status in ('pending', 'crafting', 'shipping', 'completed', 'cancelled')),
  payment_status text not null check (payment_status in ('awaiting_deposit', 'awaiting_transfer', 'cod_due', 'paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  email text not null default '',
  address text not null,
  shipping_method text not null,
  payment_method text not null,
  is_gift_hide_price boolean not null default false,
  delivery_date text not null default '',
  subtotal integer not null check (subtotal >= 0),
  discount integer not null check (discount >= 0),
  shipping_fee integer not null check (shipping_fee >= 0),
  total integer not null check (total >= 0),
  deposit_required boolean not null default false,
  deposit_amount integer not null default 0 check (deposit_amount >= 0),
  payment_due_now integer not null default 0 check (payment_due_now >= 0),
  payment_due_on_delivery integer not null default 0 check (payment_due_on_delivery >= 0),
  platform_commission_25 integer not null default 0,
  supplier_payout_75 integer not null default 0,
  admin_note text not null default '',
  items jsonb not null default '[]'::jsonb
);

create index if not exists decorex_orders_created_at_idx
  on public.decorex_orders (created_at desc);
create index if not exists decorex_orders_user_id_idx
  on public.decorex_orders (user_id, created_at desc);

create table if not exists public.decorex_visitors (
  visitor_hash text primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  last_path text not null default '/',
  page_views bigint not null default 0 check (page_views >= 0)
);

alter table public.decorex_users enable row level security;
alter table public.decorex_orders enable row level security;
alter table public.decorex_visitors enable row level security;

create or replace function public.track_decorex_visit(
  p_visitor_hash text,
  p_path text
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.decorex_visitors (visitor_hash, first_seen_at, last_seen_at, last_path, page_views)
  values (p_visitor_hash, now(), now(), left(p_path, 240), 1)
  on conflict (visitor_hash) do update
    set last_seen_at = now(),
        last_path = left(excluded.last_path, 240),
        page_views = public.decorex_visitors.page_views + 1;
$$;

create or replace function public.decorex_visitor_stats()
returns table (unique_visitors bigint, page_views bigint)
language sql
security definer
set search_path = public
as $$
  select count(*)::bigint, coalesce(sum(page_views), 0)::bigint
  from public.decorex_visitors;
$$;

create or replace function public.decorex_admin_stats()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'totalOrders', (select count(*) from public.decorex_orders),
    'pendingCount', (select count(*) from public.decorex_orders where status = 'pending'),
    'customerCount', (select count(*) from public.decorex_users where role = 'customer'),
    'totalRevenue', coalesce((select sum(total) from public.decorex_orders where status <> 'cancelled'), 0),
    'totalSubtotal', coalesce((select sum(subtotal) from public.decorex_orders where status <> 'cancelled'), 0),
    'totalCommission25', coalesce((select sum(platform_commission_25) from public.decorex_orders where status <> 'cancelled'), 0),
    'totalSupplierPayout75', coalesce((select sum(supplier_payout_75) from public.decorex_orders where status <> 'cancelled'), 0)
  );
$$;

revoke all on function public.track_decorex_visit(text, text) from public, anon, authenticated;
revoke all on function public.decorex_visitor_stats() from public, anon, authenticated;
revoke all on function public.decorex_admin_stats() from public, anon, authenticated;
grant execute on function public.track_decorex_visit(text, text) to service_role;
grant execute on function public.decorex_visitor_stats() to service_role;
grant execute on function public.decorex_admin_stats() to service_role;

revoke all on public.decorex_users from anon, authenticated;
revoke all on public.decorex_orders from anon, authenticated;
revoke all on public.decorex_visitors from anon, authenticated;
grant all on public.decorex_users to service_role;
grant all on public.decorex_orders to service_role;
grant all on public.decorex_visitors to service_role;
