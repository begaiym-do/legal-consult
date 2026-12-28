-- Booking opens only after the lawyer confirms the payment (owner's decision, stage 5).
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

create function pg_temp.pay_id() returns uuid language sql as $$
  select id from public.payments where payment_code = '583214'
$$;

select set_config('role', 'service_role', true);
select is(public.can_book('+996555000001') ->> 'reason', 'BOOKING_LOCKED', 'unpaid closes booking');
select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000001', 'r/1.jpg', 4700, '2026-12-08', null);
select is(public.can_book('+996555000001') ->> 'reason', 'BOOKING_LOCKED', 'receipt sent: still closed');
reset role;
select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
select set_config('role', 'authenticated', true);
select public.confirm_payment(pg_temp.pay_id());
reset role;
select set_config('role', 'service_role', true);
select is((public.can_book('+996555000001') ->> 'allowed')::boolean, true, 'confirmed by the lawyer: booking opens');

select * from finish();
rollback;
