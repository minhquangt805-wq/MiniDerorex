-- Apply after the original DecoreX schema. This migration is additive.
alter table public.decorex_users add column if not exists supplier_id text;
alter table public.decorex_users drop constraint if exists decorex_users_role_check;
alter table public.decorex_users
  add constraint decorex_users_role_check check (role in ('admin', 'customer', 'supplier'));
create unique index if not exists decorex_users_supplier_unique
  on public.decorex_users (supplier_id)
  where role = 'supplier' and supplier_id is not null;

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
alter table public.decorex_supplier_inventory enable row level security;
revoke all on public.decorex_supplier_inventory from anon, authenticated;
grant all on public.decorex_supplier_inventory to service_role;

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
revoke all on function public.decorex_supplier_stats(text) from public, anon, authenticated;
grant execute on function public.decorex_supplier_stats(text) to service_role;
