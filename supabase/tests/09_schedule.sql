-- Settings → Расписание: only the lawyer with the code saves it, all at once, bad input changes nothing.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

create function pg_temp.login(p_aal text) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object(
    'role', 'authenticated', 'sub', '00000000-0000-4000-9000-000000000001', 'aal', p_aal,
    'app_metadata', jsonb_build_object('role', 'lawyer'))::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.week(p_monday jsonb) returns jsonb language sql as $$
  select jsonb_build_array(
    jsonb_build_object('weekday', 1, 'isOpen', true, 'hours', p_monday),
    jsonb_build_object('weekday', 2, 'isOpen', true, 'hours', '[{"starts":"14:00","ends":"18:00"}]'::jsonb),
    jsonb_build_object('weekday', 3, 'isOpen', false, 'hours', '[]'::jsonb),
    jsonb_build_object('weekday', 4, 'isOpen', false, 'hours', '[]'::jsonb),
    jsonb_build_object('weekday', 5, 'isOpen', false, 'hours', '[]'::jsonb),
    jsonb_build_object('weekday', 6, 'isOpen', false, 'hours', '[]'::jsonb),
    jsonb_build_object('weekday', 7, 'isOpen', false, 'hours', '[]'::jsonb))
$$;
create function pg_temp.payload(p_monday jsonb, p_slot int default 60) returns jsonb language sql as $$
  select jsonb_build_object(
    'rules', jsonb_build_object('slotMinutes', p_slot, 'breakMinutes', 15, 'minHoursBefore', 5, 'daysAhead', 21),
    'weekdays', pg_temp.week(p_monday),
    'daysOff', '[{"starts":"2027-03-08","ends":"2027-03-08","title":"Праздник"}]'::jsonb)
$$;

select pg_temp.login('aal1');
select throws_ok($$ select public.save_schedule(pg_temp.payload('[{"starts":"10:00","ends":"13:00"}]')) $$,
  'P0001', 'FORBIDDEN', 'without the authenticator code the schedule cannot be saved');

select pg_temp.login('aal2');
select lives_ok($$ select public.save_schedule(pg_temp.payload('[{"starts":"10:00","ends":"13:00"},{"starts":"15:00","ends":"18:00"}]')) $$,
  'the lawyer with the code saves the schedule');
select is((select count(*)::int from public.schedule_hours where weekday = 1), 2, 'Monday has two intervals');
select is((select count(*)::int from public.schedule_weekdays where is_open), 2, 'only Monday and Tuesday are open');
select is((select break_minutes || '/' || min_hours_before || '/' || days_ahead from public.lawyer_settings), '15/5/21',
  'booking rules are saved');
select is((select string_agg(title, ',') from public.schedule_days_off), 'Праздник', 'days off are replaced');

select throws_ok($$ select public.save_schedule(pg_temp.payload('[{"starts":"10:00","ends":"13:00"},{"starts":"12:00","ends":"14:00"}]')) $$,
  'P0001', 'BAD_INPUT', 'overlapping intervals are refused');
select throws_ok($$ select public.save_schedule(pg_temp.payload('[{"starts":"10:00","ends":"13:00"}]', 45)) $$,
  'P0001', 'BAD_INPUT', 'a length outside 30/60/90 is refused and nothing changes');

select * from finish();
rollback;
