-- Tách tiến độ xử lý theo từng nhà cung cấp trong một đơn hàng.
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

alter table public.decorex_supplier_fulfillments enable row level security;
revoke all on public.decorex_supplier_fulfillments from anon, authenticated;
grant all on public.decorex_supplier_fulfillments to service_role;

-- Đưa các đơn cũ vào hàng xử lý; giữ nguyên tiến độ tổng hiện tại của đơn.
insert into public.decorex_supplier_fulfillments (
  order_code,
  supplier_id,
  status,
  events,
  created_at,
  updated_at
)
select
  o.order_code,
  suppliers.supplier_id,
  case o.status
    when 'completed' then 'delivered'
    when 'shipping' then 'shipping'
    when 'crafting' then 'preparing'
    else 'pending'
  end,
  jsonb_build_array(jsonb_build_object(
    'status', case o.status
      when 'completed' then 'delivered'
      when 'shipping' then 'shipping'
      when 'crafting' then 'preparing'
      else 'pending'
    end,
    'at', o.updated_at,
    'label', 'Đồng bộ tiến độ đơn hiện có'
  )),
  o.created_at,
  o.updated_at
from public.decorex_orders o
cross join lateral (
  select distinct item->>'supplier' as supplier_id
  from jsonb_array_elements(o.items) item
  where item->>'supplier' in ('Len Handmade ND', 'Mây Flower & Gift', 'Vườn Hoa Len')
) suppliers
where o.status <> 'cancelled'
on conflict (order_code, supplier_id) do nothing;
