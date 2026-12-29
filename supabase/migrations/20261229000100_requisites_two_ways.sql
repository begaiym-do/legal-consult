-- Settings → Реквизиты as in the mockup (CabinetSettingsPayment): a bank account and a transfer by phone,
-- each with «Показывать клиентам», and the transfer purpose with the payment code put in by the site.
-- Before: one «method» (bank account or phone). The saved row keeps what it showed.

alter table public.payment_details
  add column show_bank boolean not null default true,
  add column show_phone boolean not null default false,
  add column phone_bank_name text check (char_length(phone_bank_name) <= 120),
  add column purpose_template text check (char_length(purpose_template) between 1 and 200);

-- The old choice becomes the two switches. Not a change by the lawyer: no history line for it.
alter table public.payment_details disable trigger payment_details_history_log;
update public.payment_details set show_bank = (method = 'bank_account'), show_phone = (method = 'phone') where id;
alter table public.payment_details enable trigger payment_details_history_log;

-- Dropping «method» also drops the two checks that used it.
alter table public.payment_details drop column method;
alter table public.payment_details
  add constraint payment_details_bank_complete check (not show_bank or (bank_name is not null and account_number is not null)),
  add constraint payment_details_phone_complete check (not show_phone or phone is not null),
  add constraint payment_details_something_shown check (show_bank or show_phone);

-- The warning before saving counts receipts waiting for a check too (spec 3.6:
-- «неоплаченные консультации или квитанции на проверке»).
create or replace function public.count_clients_affected_by_requisites_change() returns int
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  return (select count(distinct client_id) from public.payments where status in ('unpaid', 'rejected', 'pending'));
end $$;
