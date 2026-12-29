-- 20261225000100 · Room: the client can end the consultation too; ending never fails for lack of requisites;
-- laws in the room only from cbd.minjust.gov.kg.

-- Shared end: full minutes × price, payment with a code. Requisites not filled in yet (stage 10) →
-- the payment keeps {"missing": true}; the pay page then says the requisites will come from the lawyer.
create function private.finish_consultation(p_id uuid, p_payment_code_digits int, p_actor public.event_actor)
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
  select * into c from public.consultations where id = p_id for update;
  if not found or c.status <> 'live' then perform private.fail('NOT_LIVE'); end if;
  v_minutes := floor(extract(epoch from (now() - c.started_at)) / 60)::int;
  v_amount := v_minutes * c.price_per_minute;
  update public.consultations set status = 'ended', ended_at = now(), billed_minutes = v_minutes, amount = v_amount
  where id = p_id;
  if v_amount > 0 then
    select to_jsonb(d) - 'id' - 'updated_at' - 'updated_by' into v_requisites from public.payment_details d;
    loop
      v_code := private.random_digits(p_payment_code_digits);
      exit when not exists (select 1 from public.payments p
        where p.payment_code = v_code and p.status in ('unpaid', 'pending', 'rejected'));
    end loop;
    insert into public.payments (consultation_id, client_id, amount, payment_code, requisites)
    values (p_id, c.client_id, v_amount, v_code, coalesce(v_requisites, '{"missing": true}'::jsonb))
    returning id into v_payment;
  end if;
  insert into public.connection_events (consultation_id, from_channel, to_channel, reason, actor)
  values (p_id, c.current_channel, coalesce(c.current_channel, 'video'), 'end', p_actor);
  return query select v_minutes, v_amount, v_payment, v_code;
end $$;

-- Lawyer: «Завершить» in the lawyer's room.
create or replace function public.end_consultation(p_id uuid, p_payment_code_digits int)
returns table (billed_minutes int, amount int, payment_id uuid, payment_code text)
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  return query select * from private.finish_consultation(p_id, p_payment_code_digits, 'lawyer');
end $$;

-- Client: «Завершить» in the client's room. Called by the server with the client id from the session.
create function public.end_consultation_by_client(p_id uuid, p_client_id uuid, p_payment_code_digits int)
returns table (billed_minutes int, amount int, payment_id uuid, payment_code text)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.consultations where id = p_id and client_id = p_client_id) then
    perform private.fail('NOT_FOUND');
  end if;
  return query select * from private.finish_consultation(p_id, p_payment_code_digits, 'client');
end $$;

revoke all on function private.finish_consultation(uuid, int, public.event_actor) from public, anon, authenticated, service_role;
revoke all on function public.end_consultation_by_client(uuid, uuid, int) from public, anon, authenticated, service_role;
grant execute on function public.end_consultation_by_client(uuid, uuid, int) to service_role;

-- A law card is only a link to the Ministry of Justice database (spec 3.11, check 28). Old rows are not rechecked.
alter table public.consultation_laws
  add constraint consultation_laws_minjust check (url ~ '^https://cbd\.minjust\.gov\.kg/') not valid;
