-- 2026-12-23 · Settings → Расписание: the lawyer saves the whole schedule in one step (stage 5).
-- Replaces working hours and days off and updates the booking rules together, or changes nothing.
-- Existing consultations are not touched (spec 3.1: a new schedule does not move created bookings).
--
-- p = {"rules": {"slotMinutes", "breakMinutes", "minHoursBefore", "daysAhead"},
--      "weekdays": [{"weekday": 1..7, "isOpen": bool, "hours": [{"starts": "10:00", "ends": "13:00"}]}],
--      "daysOff": [{"starts": "2026-12-31", "ends": "2027-01-03", "title": "…"}]}
create function public.save_schedule(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  w jsonb;
  h jsonb;
  d jsonb;
  v_weekday int;
begin
  perform private.require_lawyer();
  if jsonb_typeof(p -> 'weekdays') <> 'array' or jsonb_array_length(p -> 'weekdays') <> 7
     or jsonb_typeof(p -> 'daysOff') <> 'array' or jsonb_array_length(p -> 'daysOff') > 100 then
    perform private.fail('BAD_INPUT');
  end if;

  update public.lawyer_settings set
    slot_minutes = (p #>> '{rules,slotMinutes}')::int,
    break_minutes = (p #>> '{rules,breakMinutes}')::int,
    min_hours_before = (p #>> '{rules,minHoursBefore}')::int,
    days_ahead = (p #>> '{rules,daysAhead}')::int;
  if not found then perform private.fail('SETTINGS_MISSING'); end if;

  delete from public.schedule_hours where true;
  for w in select * from jsonb_array_elements(p -> 'weekdays') loop
    v_weekday := (w ->> 'weekday')::int;
    if v_weekday not between 1 and 7 or jsonb_array_length(coalesce(w -> 'hours', '[]')) > 6 then
      perform private.fail('BAD_INPUT');
    end if;
    update public.schedule_weekdays set is_open = coalesce((w ->> 'isOpen')::boolean, false) where weekday = v_weekday;
    for h in select * from jsonb_array_elements(coalesce(w -> 'hours', '[]')) loop
      insert into public.schedule_hours (weekday, starts, ends) values (v_weekday, (h ->> 'starts')::time, (h ->> 'ends')::time);
    end loop;
  end loop;
  -- Intervals of one day must not overlap.
  if exists (
    select 1 from public.schedule_hours a join public.schedule_hours b
      on a.weekday = b.weekday and a.id < b.id and a.starts < b.ends and b.starts < a.ends
  ) then
    perform private.fail('BAD_INPUT');
  end if;

  delete from public.schedule_days_off where true;
  for d in select * from jsonb_array_elements(p -> 'daysOff') loop
    insert into public.schedule_days_off (starts, ends, title)
    values ((d ->> 'starts')::date, (d ->> 'ends')::date, nullif(trim(d ->> 'title'), ''));
  end loop;
exception
  when invalid_text_representation or invalid_datetime_format or datetime_field_overflow or check_violation
    or not_null_violation then
    perform private.fail('BAD_INPUT');
end $$;

revoke all on function public.save_schedule(jsonb) from public, anon, service_role;
grant execute on function public.save_schedule(jsonb) to authenticated;
