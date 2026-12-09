-- 000900 · Payments: requisites for the client, receipt, confirm, «paid without receipt», «not found».

-- Requisites for the payment page (PayUpload). Server only. Never the change history.
create function public.get_public_requisites() returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(d) - 'id' - 'updated_at' - 'updated_by' from public.payment_details d
$$;

-- Client sends the receipt (PayUpload → PaySent). The server passes client_id from the session.
create function public.submit_receipt(
  p_payment_id uuid, p_client_id uuid, p_receipt_path text, p_transfer_amount int, p_transfer_date date,
  p_comment text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  p public.payments;
  v_day date;
begin
  select * into p from public.payments where id = p_payment_id and client_id = p_client_id for update;
  if not found then perform private.fail('NOT_FOUND'); end if;
  if p.status not in ('unpaid', 'rejected') then perform private.fail('ALREADY_SUBMITTED'); end if;
  if coalesce(trim(p_receipt_path), '') = '' then perform private.fail('RECEIPT_REQUIRED'); end if;
  if coalesce(p_transfer_amount, 0) <= 0 then perform private.fail('AMOUNT_REQUIRED'); end if;
  select (c.starts_at at time zone private.site_tz())::date into v_day from public.consultations c where c.id = p.consultation_id;
  if p_transfer_date is null or p_transfer_date < v_day or p_transfer_date > (now() at time zone private.site_tz())::date then
    perform private.fail('BAD_TRANSFER_DATE');
  end if;
  update public.payments set status = 'pending', receipt_path = p_receipt_path, transfer_amount = p_transfer_amount,
    transfer_date = p_transfer_date, client_comment = nullif(trim(p_comment), ''), submitted_at = now(),
    reject_reason = null, reject_note = null, decided_at = null, decided_by = null
  where id = p_payment_id;
end $$;

-- «Подтвердить» (Payments).
create function public.confirm_payment(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  update public.payments set status = 'confirmed', decided_at = now(), decided_by = auth.uid()
  where id = p_id and status = 'pending';
  if not found then perform private.fail('NOT_PENDING'); end if;
end $$;

-- «Оплачено без квитанции» (PaymentsUnpaid).
create function public.mark_paid_without_receipt(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  update public.payments set status = 'paid_no_receipt', decided_at = now(), decided_by = auth.uid()
  where id = p_id and status in ('unpaid', 'rejected');
  if not found then perform private.fail('CANNOT_MARK_PAID'); end if;
end $$;

-- «Платёж не найден» (PaymentsReject): reason and a note for the client.
create function public.reject_payment(p_id uuid, p_reason text, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  if p_reason not in ('no_code', 'not_received', 'amount_mismatch', 'other') then perform private.fail('BAD_INPUT'); end if;
  update public.payments set status = 'rejected', reject_reason = p_reason, reject_note = nullif(trim(p_note), ''),
    decided_at = now(), decided_by = auth.uid()
  where id = p_id and status = 'pending';
  if not found then perform private.fail('NOT_PENDING'); end if;
end $$;

-- Warning before changing the requisites: how many clients still have to pay by the old ones.
create function public.count_clients_affected_by_requisites_change() returns int
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  return (select count(distinct client_id) from public.payments where status in ('unpaid', 'rejected'));
end $$;

revoke all on function public.get_public_requisites(), public.submit_receipt(uuid, uuid, text, int, date, text),
  public.confirm_payment(uuid), public.mark_paid_without_receipt(uuid), public.reject_payment(uuid, text, text),
  public.count_clients_affected_by_requisites_change()
  from public, anon, authenticated, service_role;
grant execute on function public.get_public_requisites(), public.submit_receipt(uuid, uuid, text, int, date, text) to service_role;
grant execute on function public.confirm_payment(uuid), public.mark_paid_without_receipt(uuid),
  public.reject_payment(uuid, text, text), public.count_clients_affected_by_requisites_change() to authenticated;
