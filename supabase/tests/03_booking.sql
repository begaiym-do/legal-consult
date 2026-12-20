-- Booking: the database checks the rules again; unpaid → closed; two consultations never overlap.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

-- A working day in the future, within the booking window (Mon–Fri, 10–13 and 14–18 in the seed).
create function pg_temp.slot(p_hour int) returns timestamptz language sql as $$
  select ((d + make_interval(hours => p_hour)) at time zone 'Asia/Bishkek')
  from generate_series(date_trunc('day', now() at time zone 'Asia/Bishkek') + interval '2 days',
                       date_trunc('day', now() at time zone 'Asia/Bishkek') + interval '13 days', interval '1 day') d
  where extract(isodow from d) between 1 and 5
    and not exists (select 1 from public.schedule_days_off o where d::date between o.starts and o.ends)
  order by d limit 1
$$;
create function pg_temp.book(p_phone text, p_at timestamptz, p_problem text default 'Не выплатили зарплату')
returns table (consultation_id uuid, client_id uuid, room_slug text, room_code text) language sql as $$
  select * from public.book_consultation('Тест', p_phone, p_problem, p_at, 60, 100, 1, 4)
$$;

select set_config('role', 'service_role', true);

select is(public.can_book('+996555000001') ->> 'reason', 'BOOKING_LOCKED', 'unpaid consultation → booking closed');
select is((public.can_book('+996555999999') ->> 'allowed')::boolean, true, 'a new client may book');
select throws_ok($$ select pg_temp.book('+996555000001', pg_temp.slot(14)) $$, 'P0001', 'BOOKING_LOCKED',
  'the function itself refuses a client with an unpaid consultation');

select matches((select room_code from pg_temp.book('+996555100001', pg_temp.slot(14))), '^\d{4}$',
  'booking returns a 4-digit room code once');
select is((select room_code_hash ~ '^\$2' from public.consultations c join public.clients k on k.id = c.client_id
           where k.whatsapp = '+996555100001'), true, 'the room code is stored only as a hash');
select throws_ok($$ select pg_temp.book('+996555100002', pg_temp.slot(14) + interval '30 minutes') $$,
  'P0001', 'SLOT_TAKEN', 'overlapping time (with the break) is refused');
select throws_ok($$ select pg_temp.book('+996555100003', pg_temp.slot(13)) $$,
  'P0001', 'OUTSIDE_SCHEDULE', 'outside working hours is refused');
select throws_ok($$ select pg_temp.book('+996555100004', now() + interval '1 hour') $$,
  'P0001', 'TOO_SOON', 'too close to now is refused');
select throws_ok($$ select pg_temp.book('+996555100005', now() + interval '40 days') $$,
  'P0001', 'TOO_FAR', 'too far ahead is refused');
select throws_ok($$ select pg_temp.book('+996555100006', pg_temp.slot(16), '   ') $$,
  'P0001', 'PROBLEM_REQUIRED', 'the problem description is required');
select throws_ok($$ select pg_temp.book('+996555100007', pg_temp.slot(16), repeat('я', 301)) $$,
  'P0001', 'PROBLEM_TOO_LONG', 'more than 300 characters is refused');

select * from finish();
rollback;
