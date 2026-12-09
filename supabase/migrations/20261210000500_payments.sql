-- 000500 · Payments: amount, payment code, snapshot of the requisites, receipt, decision.
-- A payment row appears when the consultation ends (end_consultation). Status changes only via functions.

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  consultation_id uuid not null unique references public.consultations (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  amount int not null check (amount > 0),
  -- The client writes it in the transfer purpose; the lawyer finds the payment by it. Not a secret.
  payment_code text not null check (payment_code ~ '^\d{6}$'),
  -- Requisites as the client saw them: a later change does not alter an old payment.
  requisites jsonb not null,
  status public.payment_status not null default 'unpaid',
  receipt_path text,
  transfer_amount int check (transfer_amount > 0),
  transfer_date date,
  client_comment text check (char_length(client_comment) <= 300),
  submitted_at timestamptz,
  decided_at timestamptz,
  decided_by uuid,
  reject_reason text check (reject_reason in ('no_code', 'not_received', 'amount_mismatch', 'other')),
  reject_note text check (char_length(reject_note) <= 500),
  created_at timestamptz not null default now(),
  check (status <> 'pending' or (receipt_path is not null and transfer_amount is not null and transfer_date is not null)),
  check (status <> 'rejected' or reject_reason is not null)
);
create index payments_client on public.payments (client_id);
create index payments_status on public.payments (status);
-- Two open payments never share a code.
create unique index payments_open_code on public.payments (payment_code) where status in ('unpaid', 'pending', 'rejected');

alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated, service_role;
grant select on public.payments to authenticated, service_role;
