-- The lawyer moves or cancels a consultation that has not started.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

create function pg_temp.lawyer(p_aal text) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object('role', 'authenticated',
    'sub', '00000000-0000-4000-9000-000000000001', 'aal', p_aal, 'app_metadata', '{"role":"lawyer"}'::jsonb)::text, true);
  select set_config('role', 'authenticated', true);
$$;

-- seed: 002 tomorrow 16:00–17:30 (with the break), 003 the day after at 11:00
create temp table t as select (date_trunc('day', now() at time zone 'Asia/Bishkek') + interval '1 day') at time zone 'Asia/Bishkek' as day;
grant select on t to authenticated;

select pg_temp.lawyer('aal1');
select throws_ok($$ select public.move_consultation('10000000-0000-4000-8000-000000000003', (select day from t) + interval '10 hours', 6) $$,
  'P0001', 'FORBIDDEN', 'without the authenticator code nothing moves');
reset role;

select pg_temp.lawyer('aal2');
select throws_ok($$ select public.move_consultation('10000000-0000-4000-8000-000000000003', (select day from t) + interval '16 hours 30 minutes', 6) $$,
  'P0001', 'SLOT_TAKEN', 'a time that overlaps another consultation is refused');
select throws_ok($$ select public.move_consultation('10000000-0000-4000-8000-000000000003', now() - interval '1 hour', 6) $$,
  'P0001', 'TOO_SOON', 'a time in the past is refused');
select throws_ok($$ select public.move_consultation('10000000-0000-4000-8000-000000000001', (select day from t) + interval '10 hours', 6) $$,
  'P0001', 'CANNOT_MOVE', 'an ended consultation is not moved');
select matches(public.move_consultation('10000000-0000-4000-8000-000000000003', (select day from t) + interval '10 hours', 6),
  '^\d{6}$', 'moving gives a new six-digit code');
reset role;

select is((select starts_at from public.consultations where id = '10000000-0000-4000-8000-000000000003'),
  (select day from t) + interval '10 hours', 'the new time is saved');
select is((select blocked_until - starts_at from public.consultations where id = '10000000-0000-4000-8000-000000000003'),
  interval '90 minutes', 'the break after it moves too');
select ok(not private.code_matches('4827', (select room_code_hash from public.consultations where id = '10000000-0000-4000-8000-000000000003')),
  'the old code no longer opens the room');

select pg_temp.lawyer('aal2');
select lives_ok($$ select public.cancel_consultation('10000000-0000-4000-8000-000000000002', repeat('а', 400)) $$, 'the lawyer cancels with a reason');
select lives_ok($$ select public.move_consultation('10000000-0000-4000-8000-000000000003', (select day from t) + interval '16 hours', 6) $$,
  'the cancelled time is free again');
reset role;
select is((select status::text || ':' || char_length(cancel_reason) from public.consultations where id = '10000000-0000-4000-8000-000000000002'),
  'cancelled:300', 'cancelled, the reason kept (at most 300 characters)');

select * from finish();
rollback;
