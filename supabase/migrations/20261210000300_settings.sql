-- 000300 · Lawyer settings, working hours, days off, requisites and their history.
-- Numbers have no defaults here on purpose: the site writes them from src/config/business.js
-- (init_lawyer_settings), so the database and the code never disagree.

create table public.lawyer_settings (
  id boolean primary key default true check (id),
  -- Connection (Settings → Связь)
  video_provider text not null check (video_provider in ('daily', 'whereby')),
  backup_provider text check (backup_provider in ('daily', 'whereby')),
  default_channel public.connection_channel not null,
  suggest_audio boolean not null,
  suggest_audio_after_seconds int not null check (suggest_audio_after_seconds between 5 and 600),
  offer_whatsapp boolean not null,
  -- Booking rules (Settings → Расписание)
  slot_minutes int not null check (slot_minutes in (30, 60, 90)),
  break_minutes int not null check (break_minutes between 0 and 120),
  min_hours_before int not null check (min_hours_before between 0 and 168),
  days_ahead int not null check (days_ahead between 1 and 365),
  -- Retention, days (Settings → ИИ). null = keep.
  retention_transcript_days int not null check (retention_transcript_days between 1 and 3650),
  retention_ai_log_days int not null check (retention_ai_log_days between 1 and 3650),
  retention_receipts_days int check (retention_receipts_days between 1 and 3650),
  retention_documents_days int check (retention_documents_days between 1 and 3650),
  updated_at timestamptz not null default now()
);
create trigger lawyer_settings_updated before update on public.lawyer_settings
  for each row execute function private.set_updated_at();

-- Working hours: weekday 1 = Monday … 7 = Sunday, local Bishkek time. A closed weekday keeps its intervals.
create table public.schedule_weekdays (
  weekday smallint primary key check (weekday between 1 and 7),
  is_open boolean not null default false
);
create table public.schedule_hours (
  id bigint generated always as identity primary key,
  weekday smallint not null references public.schedule_weekdays (weekday) on delete cascade,
  starts time not null,
  ends time not null,
  check (ends > starts)
);
create index schedule_hours_weekday on public.schedule_hours (weekday);

-- Days off and holidays (inclusive), local dates.
create table public.schedule_days_off (
  id bigint generated always as identity primary key,
  starts date not null,
  ends date not null,
  title text check (char_length(title) <= 80),
  check (ends >= starts)
);

-- Requisites (Settings → Реквизиты): one row. Saved only with a fresh authenticator code (RLS, 001100).
create table public.payment_details (
  id boolean primary key default true check (id),
  recipient_name text not null check (char_length(recipient_name) between 2 and 120),
  method text not null check (method in ('bank_account', 'phone')),
  bank_name text check (char_length(bank_name) <= 120),
  account_number text check (account_number ~ '^\d{10,20}$'),
  bik text check (bik ~ '^\d{6}$'),
  inn text check (inn ~ '^\d{14}$'),
  phone text check (phone ~ '^\+996\d{9}$'),
  client_note text check (char_length(client_note) <= 300),
  is_example boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  check (method <> 'bank_account' or (bank_name is not null and account_number is not null)),
  check (method <> 'phone' or phone is not null)
);
create trigger payment_details_updated before update on public.payment_details
  for each row execute function private.set_updated_at();

-- Every saved version of the requisites. Append-only.
create table public.payment_details_history (
  id bigint generated always as identity primary key,
  snapshot jsonb not null,
  changed_at timestamptz not null default now(),
  changed_by uuid
);
create trigger payment_details_history_append_only before update or delete on public.payment_details_history
  for each row execute function private.forbid_change();

create function private.log_payment_details() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.payment_details_history (snapshot, changed_by)
  values (to_jsonb(new) - 'updated_at' - 'updated_by', auth.uid());
  new.updated_by := auth.uid();
  return new;
end $$;
create trigger payment_details_history_log before insert or update on public.payment_details
  for each row execute function private.log_payment_details();

-- Writes the settings row from src/config/business.js if it does not exist yet. Called by the server.
create function public.init_lawyer_settings(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.lawyer_settings (
    video_provider, backup_provider, default_channel, suggest_audio, suggest_audio_after_seconds, offer_whatsapp,
    slot_minutes, break_minutes, min_hours_before, days_ahead,
    retention_transcript_days, retention_ai_log_days, retention_receipts_days, retention_documents_days)
  values (
    p ->> 'videoProvider', p ->> 'backupProvider', (p ->> 'defaultChannel')::public.connection_channel,
    (p ->> 'suggestAudio')::boolean, (p ->> 'suggestAudioAfterSeconds')::int, (p ->> 'offerWhatsapp')::boolean,
    (p ->> 'slotMinutes')::int, (p ->> 'breakMinutes')::int, (p ->> 'minHoursBefore')::int, (p ->> 'daysAhead')::int,
    (p ->> 'retentionTranscriptDays')::int, (p ->> 'retentionAiLogDays')::int,
    (p ->> 'retentionReceiptsDays')::int, (p ->> 'retentionDocumentsDays')::int)
  on conflict (id) do nothing;
  insert into public.schedule_weekdays (weekday) select g from generate_series(1, 7) g on conflict do nothing;
end $$;

-- Access. RLS on, policies in 001100. Visitors (anon) get nothing.
alter table public.lawyer_settings enable row level security;
alter table public.schedule_weekdays enable row level security;
alter table public.schedule_hours enable row level security;
alter table public.schedule_days_off enable row level security;
alter table public.payment_details enable row level security;
alter table public.payment_details_history enable row level security;

revoke all on public.lawyer_settings, public.schedule_weekdays, public.schedule_hours, public.schedule_days_off,
  public.payment_details, public.payment_details_history from anon, authenticated, service_role;
grant select, update on public.lawyer_settings to authenticated;
grant select, insert, update, delete on public.schedule_weekdays, public.schedule_hours, public.schedule_days_off to authenticated;
grant select, insert, update on public.payment_details to authenticated;
grant select on public.payment_details_history to authenticated;
-- The server reads settings, hours and days off to build free slots for clients.
grant select on public.lawyer_settings, public.schedule_weekdays, public.schedule_hours, public.schedule_days_off to service_role;

revoke all on function public.init_lawyer_settings(jsonb), private.log_payment_details() from public, anon, authenticated, service_role;
grant execute on function public.init_lawyer_settings(jsonb) to service_role;
