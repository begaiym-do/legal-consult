-- The client's name follows the latest booking; the client is the same (found by WhatsApp).
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

create function pg_temp.slot(p_hour int) returns timestamptz language sql as $$
  select ((d + make_interval(hours => p_hour)) at time zone 'Asia/Bishkek')
  from generate_series(date_trunc('day', now() at time zone 'Asia/Bishkek') + interval '2 days',
                       date_trunc('day', now() at time zone 'Asia/Bishkek') + interval '13 days', interval '1 day') d
  where extract(isodow from d) between 1 and 5
    and not exists (select 1 from public.schedule_days_off o where d::date between o.starts and o.ends)
  order by d limit 1
$$;

select set_config('role', 'service_role', true);
select public.book_consultation('Айгуль', '+996555200001', 'Вопрос', pg_temp.slot(10), 60, 100, 1, 4);
reset role;
delete from public.payments where client_id = (select id from public.clients where whatsapp = '+996555200001');
select set_config('role', 'service_role', true);
select public.book_consultation('Айгуль Сыдыкова', '+996555200001', 'Вопрос', pg_temp.slot(15), 60, 100, 1, 4);
reset role;
select is((select count(*)::int from public.clients where whatsapp = '+996555200001'), 1, 'still one client for one number');
select is((select name from public.clients where whatsapp = '+996555200001'), 'Айгуль Сыдыкова', 'the name is from the latest booking');
select is((select count(*)::int from public.consultations c join public.clients k on k.id = c.client_id
           where k.whatsapp = '+996555200001'), 2, 'both bookings belong to that client');

select * from finish();
rollback;
