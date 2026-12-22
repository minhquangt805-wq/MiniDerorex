-- Allow one supplier-owner login to manage multiple partner shops.
alter table public.decorex_users
  add column if not exists supplier_ids text[] not null default '{}';
alter table public.decorex_users alter column phone drop not null;

update public.decorex_users
set supplier_ids = array[supplier_id]
where role = 'supplier'
  and supplier_id is not null
  and coalesce(cardinality(supplier_ids), 0) = 0;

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

revoke all on function public.decorex_supplier_stats_multi(text[]) from public, anon, authenticated;
grant execute on function public.decorex_supplier_stats_multi(text[]) to service_role;
