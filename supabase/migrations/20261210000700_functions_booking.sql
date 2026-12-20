-- 000700 · Booking: can the client book, client booking, lawyer creates a consultation, cancel.
-- Free slots are computed by the site (logic/available-slots.js); here the database checks again.

-- Site time zone. Must equal timeZone in src/config/business.js (a test compares them).
create function private.site_tz() returns text language sql immutable as $$ select 'Asia/Bishkek' $$;

-- Booking is closed while an earlier consultation is unpaid or its payment was not found.
create function private.booking_locked(p_client uuid) returns boolean
language sql stable as $$
  select exists (select 1 from public.payments p where p.client_id = p_client and p.status in ('unpaid', 'rejected'))
$$;

-- Does [p_start, p_start + p_minutes) fit the working hours and avoid days off? Raises the reason if not.
create function private.check_schedule(p_start timestamptz, p_minutes int) returns void
language plpgsql stable set search_path = '' as $$
declare
  local_start timestamp := p_start at time zone private.site_tz();
  local_end timestamp := local_start + make_interval(mins => p_minutes);
begin
  if local_end::date <> local_start::date then perform private.fail('OUTSIDE_SCHEDULE'); end if;
  if exists (select 1 from public.schedule_days_off d where local_start::date between d.starts and d.ends) then
    perform private.fail('DAY_OFF');
  end if;
  if not exists (
    select 1 from public.schedule_weekdays w join public.schedule_hours h on h.weekday = w.weekday
    where w.weekday = extract(isodow from local_start) and w.is_open
      and h.starts <= local_start::time and h.ends >= local_end::time
  ) then
    perform private.fail('OUTSIDE_SCHEDULE');
  end if;
end $$;

-- Finds the client by WhatsApp or creates one.
create function private.upsert_client(p_name text, p_whatsapp text) returns uuid
language plpgsql set search_path = '' as $$
declare v uuid;
begin
  select id into v from public.clients where whatsapp = p_whatsapp;
  if v is null then
    insert into public.clients (name, whatsapp) values (trim(p_name), p_whatsapp) returning id into v;
  end if;
  return v;
end $$;

-- Inserts the consultation with a new room code; SLOT_TAKEN if it overlaps another one.
create function private.insert_consultation(
  p_client uuid, p_start timestamptz, p_minutes int, p_booked_by text, p_problem text, p_topic text,
  p_agreement int, p_channel public.connection_channel, p_doc_url text, p_price int, p_code_digits int,
  out consultation_id uuid, out room_slug text, out room_code text)
language plpgsql set search_path = '' as $$
declare s public.lawyer_settings;
begin
  select * into s from public.lawyer_settings;
  if not found then perform private.fail('SETTINGS_MISSING'); end if;
  if p_code_digits not between 4 and 8 then perform private.fail('BAD_INPUT'); end if;
  room_code := private.random_digits(p_code_digits);
  room_slug := private.random_slug(10);
  begin
    insert into public.consultations (client_id, starts_at, duration_minutes, blocked_until, booked_by, problem, topic,
      agreement_version, channel, doc_url, price_per_minute, room_slug, room_code_hash)
    values (p_client, p_start, p_minutes, p_start + make_interval(mins => p_minutes + s.break_minutes), p_booked_by,
      nullif(trim(p_problem), ''), nullif(trim(p_topic), ''), p_agreement, p_channel, nullif(trim(p_doc_url), ''),
      p_price, room_slug, private.hash_code(room_code))
    returning id into consultation_id;
  exception when exclusion_violation then
    perform private.fail('SLOT_TAKEN');
  end;
end $$;

-- Can this WhatsApp number book? {"allowed": true} or {"allowed": false, "reason": "BOOKING_LOCKED"}.
create function public.can_book(p_whatsapp text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v uuid;
begin
  select id into v from public.clients where whatsapp = p_whatsapp;
  if v is not null and private.booking_locked(v) then
    return jsonb_build_object('allowed', false, 'reason', 'BOOKING_LOCKED');
  end if;
  return jsonb_build_object('allowed', true);
end $$;

-- Client booking (BookRequest → BookConfirmed). Called by the server. Returns the room code once.
create function public.book_consultation(
  p_name text, p_whatsapp text, p_problem text, p_starts_at timestamptz, p_duration int,
  p_price_per_minute int, p_agreement_version int, p_room_code_digits int)
returns table (consultation_id uuid, client_id uuid, room_slug text, room_code text)
language plpgsql security definer set search_path = '' as $$
declare
  s public.lawyer_settings;
  v_client uuid;
  r record;
begin
  if coalesce(trim(p_problem), '') = '' then perform private.fail('PROBLEM_REQUIRED'); end if;
  if char_length(p_problem) > 300 then perform private.fail('PROBLEM_TOO_LONG'); end if;
  if p_agreement_version is null then perform private.fail('AGREEMENT_REQUIRED'); end if;
  if coalesce(trim(p_name), '') = '' or p_whatsapp !~ '^\+996\d{9}$' then perform private.fail('BAD_INPUT'); end if;
  select * into s from public.lawyer_settings;
  if not found then perform private.fail('SETTINGS_MISSING'); end if;
  if p_duration <> s.slot_minutes then perform private.fail('BAD_INPUT'); end if;
  if p_starts_at < now() + make_interval(hours => s.min_hours_before) then perform private.fail('TOO_SOON'); end if;
  if p_starts_at > now() + make_interval(days => s.days_ahead) then perform private.fail('TOO_FAR'); end if;
  perform private.check_schedule(p_starts_at, p_duration);

  v_client := private.upsert_client(p_name, p_whatsapp);
  if private.booking_locked(v_client) then perform private.fail('BOOKING_LOCKED'); end if;
  select * into r from private.insert_consultation(v_client, p_starts_at, p_duration, 'client', p_problem, null,
    p_agreement_version, null, null, p_price_per_minute, p_room_code_digits);
  return query select r.consultation_id, v_client, r.room_slug, r.room_code;
end $$;

-- Lawyer creates a consultation (CabinetMain «Создать консультацию»): any length, no booking rules.
create function public.create_consultation(
  p_name text, p_whatsapp text, p_starts_at timestamptz, p_duration int, p_topic text, p_doc_url text,
  p_channel public.connection_channel, p_price_per_minute int, p_room_code_digits int)
returns table (consultation_id uuid, client_id uuid, room_slug text, room_code text)
language plpgsql security definer set search_path = '' as $$
declare
  v_client uuid;
  r record;
begin
  perform private.require_lawyer();
  if coalesce(trim(p_name), '') = '' or p_whatsapp !~ '^\+996\d{9}$' then perform private.fail('BAD_INPUT'); end if;
  v_client := private.upsert_client(p_name, p_whatsapp);
  select * into r from private.insert_consultation(v_client, p_starts_at, p_duration, 'lawyer', null, p_topic,
    null, p_channel, p_doc_url, p_price_per_minute, p_room_code_digits);
  return query select r.consultation_id, v_client, r.room_slug, r.room_code;
end $$;

create function public.cancel_consultation(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  update public.consultations set status = 'cancelled', cancelled_at = now()
  where id = p_id and status in ('scheduled', 'waiting');
  if not found then perform private.fail('CANNOT_CANCEL'); end if;
end $$;

revoke all on function private.site_tz(), private.booking_locked(uuid), private.check_schedule(timestamptz, int),
  private.upsert_client(text, text),
  private.insert_consultation(uuid, timestamptz, int, text, text, text, int, public.connection_channel, text, int, int)
  from public, anon, authenticated, service_role;
revoke all on function public.can_book(text),
  public.book_consultation(text, text, text, timestamptz, int, int, int, int),
  public.create_consultation(text, text, timestamptz, int, text, text, public.connection_channel, int, int),
  public.cancel_consultation(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.can_book(text),
  public.book_consultation(text, text, text, timestamptz, int, int, int, int) to service_role;
grant execute on function
  public.create_consultation(text, text, timestamptz, int, text, text, public.connection_channel, int, int),
  public.cancel_consultation(uuid) to authenticated;
