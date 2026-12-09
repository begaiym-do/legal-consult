-- Room code: hash, attempts, pause. End: full minutes × price, payment opened with a code and requisites.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

create function pg_temp.lawyer() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.code(p_code text) returns jsonb language sql as $$
  select public.check_room_code('demoelina01', p_code, 'ip', 5, 15)
$$;

select set_config('role', 'service_role', true);
select is(pg_temp.code('1593') ->> 'ok', 'true', 'the right code opens the room');
select is(pg_temp.code('0000') ->> 'attemptsLeft', '4', 'wrong code: attempts left are counted');
select pg_temp.code('0000'); select pg_temp.code('0000'); select pg_temp.code('0000');
select is(pg_temp.code('0000') ->> 'error', 'LOCKED', 'after 5 wrong codes — pause');
select is(pg_temp.code('1593') ->> 'error', 'LOCKED', 'during the pause even the right code waits');
select is(public.check_room_code('nosuchroom', '1593', 'ip', 5, 15) ->> 'error', 'NOT_FOUND', 'unknown room');
reset role;
select is((select count(*)::int from public.room_code_attempts where not success), 5, 'wrong attempts stay recorded');

select pg_temp.lawyer();
select lives_ok($$ select public.start_consultation('10000000-0000-4000-8000-000000000003', 'video') $$, 'the lawyer starts');
select throws_ok($$ select public.start_consultation('10000000-0000-4000-8000-000000000003', 'video') $$,
  'P0001', 'CANNOT_START', 'cannot start twice');
select lives_ok($$ select public.switch_channel('10000000-0000-4000-8000-000000000003', 'audio', 'video slow') $$,
  'switch to audio');

-- pretend the consultation began 47 minutes 59 seconds ago
reset role;
update public.consultations set started_at = now() - interval '47 minutes 59 seconds'
where id = '10000000-0000-4000-8000-000000000003';
select pg_temp.lawyer();
select results_eq(
  $$ select billed_minutes, amount, payment_code ~ '^\d{6}$' from public.end_consultation('10000000-0000-4000-8000-000000000003', 6) $$,
  $$ values (47, 4700, true) $$, 'only full minutes are paid: 47 × 100');
select is((select requisites ->> 'recipient_name' from public.payments
           where consultation_id = '10000000-0000-4000-8000-000000000003'),
  'Токтакунов Нурбек', 'the payment keeps a snapshot of the requisites');
select is((select count(*)::int from public.connection_events
           where consultation_id = '10000000-0000-4000-8000-000000000003'), 3, 'start, switch and end are in the log');

select * from finish();
rollback;
