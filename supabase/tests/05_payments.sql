-- Receipt → pending → confirmed / not found; booking stays closed until the lawyer confirms; only the owner may send it.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

create function pg_temp.lawyer() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.pay_id() returns uuid language sql as $$
  select id from public.payments where payment_code = '583214'
$$;

select set_config('role', 'service_role', true);
select throws_ok($$ select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000002',
  'r/1.jpg', 4700, '2026-12-08', null) $$, 'P0001', 'NOT_FOUND', 'another client cannot send a receipt for it');
select throws_ok($$ select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000001',
  '', 4700, '2026-12-08', null) $$, 'P0001', 'RECEIPT_REQUIRED', 'the receipt file is required');
select throws_ok($$ select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000001',
  'r/1.jpg', 4700, '2026-12-01', null) $$, 'P0001', 'BAD_TRANSFER_DATE', 'a transfer before the consultation is refused');
select lives_ok($$ select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000001',
  'r/1.jpg', 4700, '2026-12-08', 'с карты мужа') $$, 'the client sends the receipt');
select throws_ok($$ select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000001',
  'r/1.jpg', 4700, '2026-12-08', null) $$, 'P0001', 'ALREADY_SUBMITTED', 'no second receipt while waiting');
select is(public.can_book('+996555000001') ->> 'reason', 'BOOKING_LOCKED', 'a sent receipt keeps booking closed until the lawyer confirms');

reset role;
select pg_temp.lawyer();
select lives_ok($$ select public.reject_payment(pg_temp.pay_id(), 'no_code', 'Нет кода в назначении') $$, '«not found»');
select throws_ok($$ select public.confirm_payment(pg_temp.pay_id()) $$, 'P0001', 'NOT_PENDING',
  'a rejected payment is not confirmed');
reset role;
select set_config('role', 'service_role', true);
select is(public.can_book('+996555000001') ->> 'reason', 'BOOKING_LOCKED', '«not found» closes booking again');

select * from finish();
rollback;
