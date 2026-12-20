-- 000800 · Room: new code, check the code, client waiting, start, switch the connection, end.
-- End computes full minutes and the amount in the database and opens the payment.

-- New room code (CabinetCreated, «Отправить в WhatsApp»). The old code stops working. Returned once.
create function public.reset_room_code(p_id uuid, p_room_code_digits int) returns text
language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  perform private.require_lawyer();
  if p_room_code_digits not between 4 and 8 then perform private.fail('BAD_INPUT'); end if;
  v_code := private.random_digits(p_room_code_digits);
  update public.consultations set room_code_hash = private.hash_code(v_code)
  where id = p_id and status in ('scheduled', 'waiting', 'live');
  if not found then perform private.fail('NOT_FOUND'); end if;
  return v_code;
end $$;

-- Client enters the room code (RoomCode). Called by the server.
-- Returns {"ok": true, "consultationId", "clientId", "status"} or {"ok": false, "error": …}:
-- NOT_FOUND; LOCKED + "until"; WRONG_CODE + "attemptsLeft". A result, not an exception, so that the wrong
-- attempt stays recorded (an exception would roll it back).
create function public.check_room_code(
  p_slug text, p_code text, p_ip_hash text, p_max_attempts int, p_lock_minutes int)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  c public.consultations;
  v_failed int;
  v_last timestamptz;
begin
  select * into c from public.consultations where room_slug = p_slug for update;
  if not found or c.status = 'cancelled' then
    return jsonb_build_object('ok', false, 'error', 'NOT_FOUND');
  end if;

  -- wrong codes since the last success, within the lock window
  select count(*), max(a.at) into v_failed, v_last from public.room_code_attempts a
  where a.consultation_id = c.id and not a.success
    and a.at > now() - make_interval(mins => p_lock_minutes)
    and a.at > coalesce((select max(b.at) from public.room_code_attempts b
                         where b.consultation_id = c.id and b.success), '-infinity');
  if v_failed >= p_max_attempts then
    return jsonb_build_object('ok', false, 'error', 'LOCKED', 'until', v_last + make_interval(mins => p_lock_minutes));
  end if;

  if not private.code_matches(p_code, c.room_code_hash) then
    insert into public.room_code_attempts (consultation_id, ip_hash, success) values (c.id, p_ip_hash, false);
    if v_failed + 1 >= p_max_attempts then
      return jsonb_build_object('ok', false, 'error', 'LOCKED', 'until', now() + make_interval(mins => p_lock_minutes));
    end if;
    return jsonb_build_object('ok', false, 'error', 'WRONG_CODE', 'attemptsLeft', p_max_attempts - v_failed - 1);
  end if;

  insert into public.room_code_attempts (consultation_id, ip_hash, success) values (c.id, p_ip_hash, true);
  return jsonb_build_object('ok', true, 'consultationId', c.id, 'clientId', c.client_id, 'status', c.status);
end $$;

-- Client opened the waiting screen (Waiting).
create function public.mark_client_waiting(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.consultations set status = 'waiting' where id = p_id and status = 'scheduled';
end $$;

-- Lawyer enters the room: the timer starts.
create function public.start_consultation(p_id uuid, p_channel public.connection_channel) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare v_at timestamptz := now();
begin
  perform private.require_lawyer();
  update public.consultations set status = 'live', started_at = v_at, current_channel = p_channel
  where id = p_id and status in ('scheduled', 'waiting');
  if not found then perform private.fail('CANNOT_START'); end if;
  insert into public.connection_events (consultation_id, from_channel, to_channel, reason, actor)
  values (p_id, null, p_channel, 'start', 'lawyer');
  return v_at;
end $$;

-- Switch the connection (menu «Связь»): video ↔ backup video ↔ audio ↔ WhatsApp.
create function public.switch_channel(p_id uuid, p_to public.connection_channel, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_from public.connection_channel;
begin
  perform private.require_lawyer();
  select current_channel into v_from from public.consultations where id = p_id and status = 'live' for update;
  if not found then perform private.fail('NOT_LIVE'); end if;
  update public.consultations set current_channel = p_to where id = p_id;
  insert into public.connection_events (consultation_id, from_channel, to_channel, reason, actor)
  values (p_id, v_from, p_to, left(p_reason, 200), 'lawyer');
end $$;

-- «Завершить»: full minutes × price. Opens the payment with a code and a snapshot of the requisites.
-- 0 full minutes → nothing to pay, no payment row.
create function public.end_consultation(p_id uuid, p_payment_code_digits int)
returns table (billed_minutes int, amount int, payment_id uuid, payment_code text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  c public.consultations;
  v_minutes int;
  v_amount int;
  v_payment uuid;
  v_code text;
  v_requisites jsonb;
begin
  perform private.require_lawyer();
  select * into c from public.consultations where id = p_id for update;
  if not found or c.status <> 'live' then perform private.fail('NOT_LIVE'); end if;
  v_minutes := floor(extract(epoch from (now() - c.started_at)) / 60)::int;
  v_amount := v_minutes * c.price_per_minute;
  update public.consultations set status = 'ended', ended_at = now(), billed_minutes = v_minutes, amount = v_amount
  where id = p_id;
  if v_amount > 0 then
    select to_jsonb(d) - 'id' - 'updated_at' - 'updated_by' into v_requisites from public.payment_details d;
    if v_requisites is null then perform private.fail('REQUISITES_MISSING'); end if;
    loop
      v_code := private.random_digits(p_payment_code_digits);
      exit when not exists (select 1 from public.payments p
        where p.payment_code = v_code and p.status in ('unpaid', 'pending', 'rejected'));
    end loop;
    insert into public.payments (consultation_id, client_id, amount, payment_code, requisites)
    values (p_id, c.client_id, v_amount, v_code, v_requisites) returning id into v_payment;
  end if;
  insert into public.connection_events (consultation_id, from_channel, to_channel, reason, actor)
  values (p_id, c.current_channel, coalesce(c.current_channel, 'video'), 'end', 'lawyer');
  return query select v_minutes, v_amount, v_payment, v_code;
end $$;

revoke all on function public.reset_room_code(uuid, int), public.check_room_code(text, text, text, int, int),
  public.mark_client_waiting(uuid), public.start_consultation(uuid, public.connection_channel),
  public.switch_channel(uuid, public.connection_channel, text), public.end_consultation(uuid, int)
  from public, anon, authenticated, service_role;
grant execute on function public.check_room_code(text, text, text, int, int), public.mark_client_waiting(uuid) to service_role;
grant execute on function public.reset_room_code(uuid, int), public.start_consultation(uuid, public.connection_channel),
  public.switch_channel(uuid, public.connection_channel, text), public.end_consultation(uuid, int) to authenticated;
