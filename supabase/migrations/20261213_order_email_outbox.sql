-- Inserted in the same transaction as the order; do not backfill historical orders.
create table if not exists public.decorex_order_email_outbox (
  order_code text primary key references public.decorex_orders(order_code) on delete cascade,
  created_at timestamptz not null default now(),
  next_attempt_at timestamptz not null default now(),
  lease_until timestamptz,
  attempts integer not null default 0,
  sent_at timestamptz,
  last_error text not null default ''
);
alter table public.decorex_order_email_outbox enable row level security;
revoke all on public.decorex_order_email_outbox from anon, authenticated;
grant all on public.decorex_order_email_outbox to service_role;

create or replace function public.decorex_enqueue_order_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.decorex_order_email_outbox(order_code) values (new.order_code)
  on conflict (order_code) do nothing;
  return new;
end $$;
drop trigger if exists decorex_enqueue_order_email on public.decorex_orders;
create trigger decorex_enqueue_order_email after insert on public.decorex_orders
for each row execute function public.decorex_enqueue_order_email();

create or replace function public.decorex_claim_order_emails()
returns table(order_code text, attempts integer)
language sql security definer set search_path = public as $$
  with picked as (
    select q.order_code from public.decorex_order_email_outbox q
    where q.sent_at is null and q.next_attempt_at <= now()
      and (q.lease_until is null or q.lease_until < now())
    order by q.created_at for update skip locked limit 2
  )
  update public.decorex_order_email_outbox q
  set lease_until = now() + interval '2 minutes', attempts = q.attempts + 1
  from picked where q.order_code = picked.order_code
  returning q.order_code, q.attempts;
$$;
revoke all on function public.decorex_claim_order_emails() from public, anon, authenticated;
grant execute on function public.decorex_claim_order_emails() to service_role;
