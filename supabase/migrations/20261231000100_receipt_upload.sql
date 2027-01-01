-- 20261231000100 · Payment page (PayUpload → PaySent, PayEmail).
-- 1. The receipt keeps its original file name and size (PaySent, the letter, Payments).
-- 2. When the receipt is sent, the payment keeps the requisites the client saw at that moment (spec 3.4.7):
--    the client sees the current requisites, which may have changed since the consultation ended.
-- 3. The receipts bucket takes only JPG, PNG and PDF up to 10 MB: the browser uploads the file straight to
--    the storage by a one-time link (a site function cannot take a request this big).
-- 4. The lawyer's e-mail for the letter with the receipt.

alter table public.payments
  add column receipt_file_name text check (char_length(receipt_file_name) between 1 and 120),
  add column receipt_size_bytes int check (receipt_size_bytes > 0);

update storage.buckets set file_size_limit = 10 * 1024 * 1024,
  allowed_mime_types = array['image/jpeg', 'image/png', 'application/pdf']
where id = 'receipts';

-- Client sends the receipt. The server passes client_id from the session.
create function public.submit_receipt(
  p_payment_id uuid, p_client_id uuid, p_receipt_path text, p_transfer_amount int, p_transfer_date date,
  p_comment text, p_file_name text, p_size_bytes int)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  p public.payments;
  v_day date;
  v_requisites jsonb;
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
  select to_jsonb(d) - 'id' - 'updated_at' - 'updated_by' into v_requisites from public.payment_details d;
  update public.payments set status = 'pending', receipt_path = p_receipt_path, transfer_amount = p_transfer_amount,
    transfer_date = p_transfer_date, client_comment = nullif(trim(p_comment), ''), submitted_at = now(),
    receipt_file_name = nullif(trim(p_file_name), ''), receipt_size_bytes = p_size_bytes,
    requisites = coalesce(v_requisites, requisites),
    reject_reason = null, reject_note = null, decided_at = null, decided_by = null
  where id = p_payment_id;
end $$;

-- The old form (without the file name) stays for anything that still calls it.
create or replace function public.submit_receipt(
  p_payment_id uuid, p_client_id uuid, p_receipt_path text, p_transfer_amount int, p_transfer_date date,
  p_comment text)
returns void
language sql security definer set search_path = '' as $$
  select public.submit_receipt(p_payment_id, p_client_id, p_receipt_path, p_transfer_amount, p_transfer_date,
    p_comment, null::text, null::int)
$$;

-- Where the letter with the receipt goes: the lawyer's sign-in e-mail. Server only.
create function public.lawyer_notify_email() returns text
language sql stable security definer set search_path = '' as $$
  select u.email from auth.users u
  where coalesce(u.raw_app_meta_data ->> 'role', '') = 'lawyer' and u.email is not null
  order by u.email limit 1
$$;

revoke all on function public.submit_receipt(uuid, uuid, text, int, date, text, text, int), public.lawyer_notify_email()
  from public, anon, authenticated, service_role;
grant execute on function public.submit_receipt(uuid, uuid, text, int, date, text, text, int), public.lawyer_notify_email()
  to service_role;
