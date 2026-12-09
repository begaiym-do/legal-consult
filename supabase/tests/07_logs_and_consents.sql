-- Connection log and consents are append-only; they leave only together with their consultation.
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into public.consents (client_id, consultation_id, kind, version)
values ('00000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', 'agreement', 1);

select throws_ok($$ update public.connection_events set reason = 'x' $$, 'P0001', 'APPEND_ONLY', 'the log cannot be edited');
select throws_ok($$ delete from public.connection_events $$, 'P0001', 'APPEND_ONLY', 'the log cannot be deleted');
select throws_ok($$ update public.consents set version = 2 $$, 'P0001', 'APPEND_ONLY', 'a consent cannot be edited');
select lives_ok($$ delete from public.consultations where id = '10000000-0000-4000-8000-000000000004' $$,
  'removing a consultation (retention) removes its log and consents');
select is((select count(*)::int from public.connection_events where consultation_id = '10000000-0000-4000-8000-000000000004'),
  0, 'nothing of it is left');

select * from finish();
rollback;
