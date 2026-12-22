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
revoke all on public.decorex_payment_events from public, anon, authenticated;
grant all on public.decorex_payment_events to service_role;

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

  if not found then
    return jsonb_build_object('accepted', true, 'matched', false);
  end if;

  v_amount_paid := least(v_order.total, coalesce(v_order.amount_paid, 0) + p_transfer_amount);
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

revoke all on function public.process_decorex_sepay_transfer(text, text, text, integer, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.process_decorex_sepay_transfer(text, text, text, integer, text, jsonb)
  to service_role;
