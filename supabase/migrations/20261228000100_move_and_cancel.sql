-- 20261228000100 · The lawyer moves or cancels a consultation that has not started (owner's request,
-- sketch approved on 2026-12-28). The client gets a WhatsApp message prepared by the site.
--   Move: a new time (only when it is free), a new room code (the old one is kept only as a hash).
--   Cancel: with a reason the client sees on the room link; the time becomes free for others.

alter table public.consultations
  add column cancel_reason text check (char_length(cancel_reason) <= 300);

-- Move. Free time is checked by the overlap rule of the table (SLOT_TAKEN), as for a new booking.
-- Returns the new room code once.
create function public.move_consultation(p_id uuid, p_starts_at timestamptz, p_room_code_digits int)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  c public.consultations;
  v_break int;
  v_code text;
begin
  perform private.require_lawyer();
  if p_room_code_digits not between 4 and 8 or p_starts_at is null then perform private.fail('BAD_INPUT'); end if;
  select * into c from public.consultations where id = p_id for update;
  if not found or c.status not in ('scheduled', 'waiting') then perform private.fail('CANNOT_MOVE'); end if;
  if p_starts_at <= now() then perform private.fail('TOO_SOON'); end if;
  select break_minutes into v_break from public.lawyer_settings;
  if not found then perform private.fail('SETTINGS_MISSING'); end if;
  v_code := private.random_digits(p_room_code_digits);
  begin
    update public.consultations
    set starts_at = p_starts_at,
        blocked_until = p_starts_at + make_interval(mins => duration_minutes + v_break),
        status = 'scheduled',
        room_code_hash = private.hash_code(v_code)
    where id = p_id;
  exception when exclusion_violation then
    perform private.fail('SLOT_TAKEN');
  end;
  return v_code;
end $$;

-- Cancel with a reason (the old cancel_consultation(uuid) stays for compatibility).
create function public.cancel_consultation(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  update public.consultations
  set status = 'cancelled', cancelled_at = now(), cancel_reason = nullif(left(trim(p_reason), 300), '')
  where id = p_id and status in ('scheduled', 'waiting');
  if not found then perform private.fail('CANNOT_CANCEL'); end if;
end $$;

revoke all on function public.move_consultation(uuid, timestamptz, int), public.cancel_consultation(uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.move_consultation(uuid, timestamptz, int), public.cancel_consultation(uuid, text)
  to authenticated;
