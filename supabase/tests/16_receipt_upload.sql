-- Payment page: the receipt keeps its file name and size, the payment keeps the requisites of the moment
-- the receipt was sent, the bucket takes only small JPG/PNG/PDF, and only the server learns the lawyer's e-mail.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

create function pg_temp.lawyer() returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object(
    'role', 'authenticated', 'sub', '00000000-0000-4000-9000-000000000001', 'aal', 'aal2',
    'app_metadata', jsonb_build_object('role', 'lawyer'),
    'amr', jsonb_build_array(jsonb_build_object('method', 'totp', 'timestamp', extract(epoch from now())::bigint)))::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.pay_id() returns uuid language sql as $$
  select id from public.payments where payment_code = '583214'
$$;

-- the lawyer changes the requisites after the consultation has ended
select pg_temp.lawyer();
update public.payment_details set bank_name = 'Новый банк', is_example = false where id;
reset role;

select set_config('role', 'service_role', true);
select lives_ok($$ select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000001',
  'p/1.jpg', 4700, '2026-12-08', null, 'kvitanciya.jpg', 1258291) $$, 'the client sends the receipt with its name');
reset role;
select is((select receipt_file_name || ' ' || receipt_size_bytes from public.payments where id = pg_temp.pay_id()),
  'kvitanciya.jpg 1258291', 'the file name and size are kept');
select is((select requisites ->> 'bank_name' from public.payments where id = pg_temp.pay_id()), 'Новый банк',
  'the payment keeps the requisites the client saw when sending');

select pg_temp.lawyer();
select public.reject_payment(pg_temp.pay_id(), 'no_code', null);
reset role;
select set_config('role', 'service_role', true);
select lives_ok($$ select public.submit_receipt(pg_temp.pay_id(), '00000000-0000-4000-8000-000000000001',
  'p/2.jpg', 4700, '2026-12-08', null) $$, 'the old form still works after «not found»');
reset role;
select is((select status::text || ' ' || coalesce(receipt_file_name, '-') from public.payments where id = pg_temp.pay_id()),
  'pending -', 'a new receipt replaces the old file name');

select is((select file_size_limit from storage.buckets where id = 'receipts'), 10485760::bigint, 'receipts up to 10 MB');
select is((select allowed_mime_types from storage.buckets where id = 'receipts'),
  array['image/jpeg', 'image/png', 'application/pdf'], 'receipts: JPG, PNG or PDF only');

insert into auth.users (id, email, raw_app_meta_data) values
  ('00000000-0000-4000-9000-000000000001', 'lawyer@example.test', '{"role": "lawyer"}'),
  (gen_random_uuid(), 'someone@example.test', '{}');
select set_config('role', 'service_role', true);
select is(public.lawyer_notify_email(), 'lawyer@example.test', 'the letter goes to the lawyer');
reset role;
select pg_temp.lawyer();
select throws_ok($$ select public.lawyer_notify_email() $$, '42501', null, 'the browser cannot ask for the e-mail');
reset role;

select * from finish();
rollback;
