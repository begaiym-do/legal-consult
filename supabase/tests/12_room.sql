-- Stage 6: the client ends the consultation; ending works without requisites; laws only from cbd.minjust.gov.kg.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

create function pg_temp.lawyer() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
  select set_config('role', 'authenticated', true);
$$;

select pg_temp.lawyer();
select lives_ok($$ select public.start_consultation('10000000-0000-4000-8000-000000000002', 'video') $$, 'the lawyer starts');
select throws_ok($$ insert into public.consultation_laws (consultation_id, title, url)
  values ('10000000-0000-4000-8000-000000000002', 'x', 'https://example.com/law') $$,
  '23514', null, 'a law from another site is refused');
select lives_ok($$ insert into public.consultation_laws (consultation_id, title, url)
  values ('10000000-0000-4000-8000-000000000002', 'Закон', 'https://cbd.minjust.gov.kg/202004') $$,
  'a law from cbd.minjust.gov.kg is saved');

reset role;
update public.consultations set started_at = now() - interval '12 minutes 40 seconds'
where id = '10000000-0000-4000-8000-000000000002';
delete from public.payment_details where id;

select set_config('role', 'service_role', true);
select throws_ok($$ select * from public.end_consultation_by_client('10000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000003', 6) $$, 'P0001', 'NOT_FOUND', 'another client cannot end it');
select results_eq($$ select billed_minutes, amount from public.end_consultation_by_client(
  '10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 6) $$,
  $$ values (12, 1200) $$, 'the client ends: 12 full minutes');
select throws_ok($$ select * from public.end_consultation_by_client('10000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000002', 6) $$, 'P0001', 'NOT_LIVE', 'cannot end twice');
reset role;

select is((select requisites ->> 'missing' from public.payments
           where consultation_id = '10000000-0000-4000-8000-000000000002'),
  'true', 'without requisites the payment waits for them');
select is((select actor::text from public.connection_events
           where consultation_id = '10000000-0000-4000-8000-000000000002' and reason = 'end'),
  'client', 'the log says the client ended it');

select set_config('role', 'authenticated', true);
select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000099"}', true);
select throws_ok($$ select * from public.end_consultation_by_client('10000000-0000-4000-8000-000000000003',
  '00000000-0000-4000-8000-000000000003', 6) $$, '42501', null, 'a browser cannot call the client end');
reset role;

select * from finish();
rollback;
