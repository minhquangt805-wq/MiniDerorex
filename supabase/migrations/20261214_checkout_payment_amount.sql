alter table public.decorex_orders
  add column if not exists amount_paid integer not null default 0;

update public.decorex_orders
set amount_paid = total
where payment_status = 'paid' and amount_paid = 0;

alter table public.decorex_orders
  drop constraint if exists decorex_orders_payment_status_check;

alter table public.decorex_orders
  add constraint decorex_orders_payment_status_check
  check (payment_status in ('awaiting_deposit', 'awaiting_transfer', 'cod_due', 'partially_paid', 'paid'));

alter table public.decorex_orders
  drop constraint if exists decorex_orders_amount_paid_lte_total_check;

alter table public.decorex_orders
  add constraint decorex_orders_amount_paid_lte_total_check
  check (amount_paid >= 0 and amount_paid <= total);
