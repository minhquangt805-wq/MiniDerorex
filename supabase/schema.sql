-- DecoreX production database schema.
-- Run this once in the Supabase SQL editor before configuring Vercel.

create table if not exists public.decorex_users (
  id text primary key,
  email text not null,
  username text not null,
  name text not null,
  phone text,
  address text not null default '',
  role text not null check (role in ('admin', 'customer')),
  password_salt text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.decorex_users add column if not exists supplier_id text;
alter table public.decorex_users add column if not exists supplier_ids text[] not null default '{}';
alter table public.decorex_users alter column phone drop not null;
alter table public.decorex_users drop constraint if exists decorex_users_role_check;
alter table public.decorex_users
  add constraint decorex_users_role_check check (role in ('admin', 'customer', 'supplier'));

create unique index if not exists decorex_users_email_unique
  on public.decorex_users (lower(email));
create unique index if not exists decorex_users_phone_unique
  on public.decorex_users (phone);
create unique index if not exists decorex_users_normalized_phone_unique
  on public.decorex_users (regexp_replace(phone, '[^0-9]', '', 'g'));
create unique index if not exists decorex_users_supplier_unique
  on public.decorex_users (supplier_id)
  where role = 'supplier' and supplier_id is not null;

create table if not exists public.decorex_orders (
  order_code text primary key,
  idempotency_key text not null unique,
  user_id text not null,
  user_email text not null default '',
  status text not null check (status in ('pending', 'crafting', 'shipping', 'completed', 'cancelled')),
  payment_status text not null check (payment_status in ('awaiting_deposit', 'awaiting_transfer', 'cod_due', 'partially_paid', 'paid')),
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
  amount_paid integer not null default 0 check (amount_paid >= 0 and amount_paid <= total),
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

create table if not exists public.decorex_payment_events (
  provider text not null check (provider = 'sepay'),
  transaction_id text not null,
  order_code text,
  account_number text not null,
  transfer_amount integer not null check (transfer_amount > 0),
  transfer_content text not null default '',
  payload jsonb not null default '{}'::jsonb,
  processing_status text not null default 'unmatched'
    check (processing_status in ('matched', 'unmatched')),
  received_at timestamptz not null default now(),
  primary key (provider, transaction_id)
);

create index if not exists decorex_payment_events_order_code_idx
  on public.decorex_payment_events (order_code, received_at desc);
alter table public.decorex_payment_events enable row level security;

create table if not exists public.decorex_visitors (
  visitor_hash text primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  last_path text not null default '/',
  page_views bigint not null default 0 check (page_views >= 0)
);

create table if not exists public.decorex_supplier_inventory (
  product_id text primary key,
  supplier_id text not null,
  in_stock boolean not null default true,
  is_published boolean not null default true,
  product_data jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists decorex_supplier_inventory_supplier_idx
  on public.decorex_supplier_inventory (supplier_id, updated_at desc);

create table if not exists public.decorex_supplier_fulfillments (
  order_code text not null references public.decorex_orders(order_code) on delete cascade,
  supplier_id text not null,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'preparing', 'shipping', 'delivered')),
  estimated_delivery_at timestamptz,
  carrier text not null default '',
  tracking_number text not null default '',
  events jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (order_code, supplier_id)
);

create index if not exists decorex_supplier_fulfillments_supplier_idx
  on public.decorex_supplier_fulfillments (supplier_id, created_at desc);

alter table public.decorex_users enable row level security;
alter table public.decorex_orders enable row level security;
alter table public.decorex_visitors enable row level security;
alter table public.decorex_supplier_inventory enable row level security;
alter table public.decorex_supplier_fulfillments enable row level security;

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

-- Supplier sales deliberately return product totals only. Customer contact data,
-- order addresses, traffic stats, commission and payout fields are never selected.
create or replace function public.decorex_supplier_stats(p_supplier_id text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  with supplier_lines as (
    select
      o.order_code,
      item->>'productId' as product_id,
      item->>'name' as product_name,
      coalesce((item->>'quantity')::integer, 0) as quantity,
      (coalesce((item->>'basePrice')::integer, 0) +
       coalesce((item->>'extraPrice')::integer, 0)) *
       coalesce((item->>'quantity')::integer, 0) as revenue
    from public.decorex_orders o
    cross join lateral jsonb_array_elements(o.items) item
    where o.status <> 'cancelled'
      and item->>'supplier' = p_supplier_id
  )
  select jsonb_build_object(
    'totalRevenue', coalesce((select sum(revenue) from supplier_lines), 0),
    'totalOrders', coalesce((select count(distinct order_code) from supplier_lines), 0),
    'totalUnits', coalesce((select sum(quantity) from supplier_lines), 0),
    'products', coalesce((
      select jsonb_agg(jsonb_build_object(
        'productId', product_id,
        'name', product_name,
        'units', units,
        'revenue', revenue
      ) order by revenue desc)
      from (
        select product_id, product_name, sum(quantity) as units, sum(revenue) as revenue
        from supplier_lines
        group by product_id, product_name
      ) product_totals
    ), '[]'::jsonb)
  );
$$;

-- A shared owner account can manage all three partner shops. This aggregate
-- returns shop product totals only; it never exposes commission or traffic.
create or replace function public.decorex_supplier_stats_multi(p_supplier_ids text[])
returns jsonb
language sql
security definer
set search_path = public
as $$
  with supplier_lines as (
    select
      o.order_code,
      item->>'productId' as product_id,
      item->>'name' as product_name,
      coalesce((item->>'quantity')::integer, 0) as quantity,
      (coalesce((item->>'basePrice')::integer, 0) +
       coalesce((item->>'extraPrice')::integer, 0)) *
       coalesce((item->>'quantity')::integer, 0) as revenue
    from public.decorex_orders o
    cross join lateral jsonb_array_elements(o.items) item
    where o.status <> 'cancelled'
      and item->>'supplier' = any(coalesce(p_supplier_ids, '{}'::text[]))
      and item->>'supplier' in ('Len Handmade ND', 'Mây Flower & Gift', 'Vườn Hoa Len')
  )
  select jsonb_build_object(
    'totalRevenue', coalesce((select sum(revenue) from supplier_lines), 0),
    'totalOrders', coalesce((select count(distinct order_code) from supplier_lines), 0),
    'totalUnits', coalesce((select sum(quantity) from supplier_lines), 0),
    'products', coalesce((
      select jsonb_agg(jsonb_build_object(
        'productId', product_id,
        'name', product_name,
        'units', units,
        'revenue', revenue
      ) order by revenue desc)
      from (
        select product_id, product_name, sum(quantity) as units, sum(revenue) as revenue
        from supplier_lines
        group by product_id, product_name
      ) product_totals
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.track_decorex_visit(text, text) from public, anon, authenticated;
revoke all on function public.decorex_visitor_stats() from public, anon, authenticated;
revoke all on function public.decorex_admin_stats() from public, anon, authenticated;
revoke all on function public.decorex_supplier_stats(text) from public, anon, authenticated;
revoke all on function public.decorex_supplier_stats_multi(text[]) from public, anon, authenticated;
grant execute on function public.track_decorex_visit(text, text) to service_role;
grant execute on function public.decorex_visitor_stats() to service_role;
grant execute on function public.decorex_admin_stats() to service_role;
grant execute on function public.decorex_supplier_stats(text) to service_role;
grant execute on function public.decorex_supplier_stats_multi(text[]) to service_role;

revoke all on public.decorex_users from anon, authenticated;
revoke all on public.decorex_orders from anon, authenticated;
revoke all on public.decorex_visitors from anon, authenticated;
revoke all on public.decorex_supplier_inventory from anon, authenticated;
revoke all on public.decorex_supplier_fulfillments from anon, authenticated;
grant all on public.decorex_users to service_role;
grant all on public.decorex_orders to service_role;
grant all on public.decorex_visitors to service_role;
grant all on public.decorex_supplier_inventory to service_role;
grant all on public.decorex_supplier_fulfillments to service_role;

create or replace function public.process_decorex_sepay_transfer(
  p_transaction_id text,
  p_order_code text,
  p_account_number text,
  p_transfer_amount integer,
  p_transfer_content text,
  p_payload jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.decorex_orders%rowtype;
  v_inserted_count integer;
  v_amount_paid integer;
  v_payment_status text;
begin
  if coalesce(length(trim(p_transaction_id)), 0) = 0
     or coalesce(length(trim(p_account_number)), 0) = 0
     or p_transfer_amount is null or p_transfer_amount <= 0 then
    raise exception 'Invalid transfer data';
  end if;

  insert into public.decorex_payment_events (
    provider, transaction_id, order_code, account_number, transfer_amount,
    transfer_content, payload, processing_status
  ) values (
    'sepay', trim(p_transaction_id), nullif(trim(p_order_code), ''),
    trim(p_account_number), p_transfer_amount,
    left(coalesce(p_transfer_content, ''), 1000), coalesce(p_payload, '{}'::jsonb),
    'unmatched'
  ) on conflict (provider, transaction_id) do nothing;

  get diagnostics v_inserted_count = row_count;
  if v_inserted_count = 0 then
    return jsonb_build_object('accepted', true, 'duplicate', true);
  end if;

  if p_order_code is null or p_order_code !~* '^DX-[0-9]{7}-[A-F0-9]{4}$' then
    return jsonb_build_object('accepted', true, 'matched', false);
  end if;

  select * into v_order
  from public.decorex_orders
  where order_code = upper(p_order_code)
  for update;

  if not found or v_order.status = 'cancelled' or v_order.payment_due_now <= 0 then
    return jsonb_build_object('accepted', true, 'matched', false);
  end if;

  v_amount_paid := least(v_order.total, coalesce(v_order.amount_paid, 0)::bigint + p_transfer_amount);
  v_payment_status := case
    when v_amount_paid >= v_order.total then 'paid'
    when v_amount_paid > 0 then 'partially_paid'
    else v_order.payment_status
  end;

  update public.decorex_orders
  set amount_paid = v_amount_paid,
      payment_status = v_payment_status,
      updated_at = now()
  where order_code = upper(p_order_code);

  update public.decorex_payment_events
  set processing_status = 'matched'
  where provider = 'sepay' and transaction_id = trim(p_transaction_id);

  return jsonb_build_object(
    'accepted', true,
    'matched', true,
    'amountPaid', v_amount_paid,
    'paymentStatus', v_payment_status
  );
end;
$$;

revoke all on public.decorex_payment_events from public, anon, authenticated;
grant all on public.decorex_payment_events to service_role;
revoke all on function public.process_decorex_sepay_transfer(text, text, text, integer, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.process_decorex_sepay_transfer(text, text, text, integer, text, jsonb)
  to service_role;
