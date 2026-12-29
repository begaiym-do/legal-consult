-- Settings → Реквизиты: two ways to pay with «Показывать клиентам», a complete shown way,
-- the history line on every save, and the warning count (unpaid, rejected and receipts on check).
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

create function pg_temp.login(p_totp_age_seconds int) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object(
    'role', 'authenticated', 'sub', '00000000-0000-4000-9000-000000000001', 'aal', 'aal2',
    'app_metadata', jsonb_build_object('role', 'lawyer'),
    'amr', jsonb_build_array(jsonb_build_object('method', 'totp',
      'timestamp', extract(epoch from now())::bigint - p_totp_age_seconds)))::text, true);
  select set_config('role', 'authenticated', true);
$$;

select is((select show_bank::text || ':' || show_phone::text from public.payment_details), 'true:false',
  'the example shows the bank account only');
select is((select purpose_template from public.payment_details), 'Оплата консультации, код [код платежа]',
  'the example purpose is from the mockup');

select pg_temp.login(30);
select throws_ok($$ update public.payment_details set show_bank = false, show_phone = false where id $$, '23514', null,
  'at least one way is shown to clients');
select throws_ok($$ update public.payment_details set show_phone = true, phone = null where id $$, '23514', null,
  'a shown phone transfer needs the number');
select lives_ok($$ update public.payment_details set show_phone = true, phone = '+996700000000', phone_bank_name = 'Кошелёк',
  is_example = false where id $$, 'both ways can be shown');
reset role;
select is((select count(*)::int from public.payment_details_history), 2, 'the save added one history line');
select is((select (snapshot ->> 'show_phone') || ' ' || (snapshot ->> 'phone') from public.payment_details_history
  order by id desc limit 1), 'true +996700000000', 'the history keeps what became');

select pg_temp.login(30);
select is(public.count_clients_affected_by_requisites_change(),
  (select count(distinct client_id)::int from public.payments where status in ('unpaid', 'rejected', 'pending')),
  'the warning counts unpaid, rejected and receipts on check');
reset role;

select * from finish();
rollback;
