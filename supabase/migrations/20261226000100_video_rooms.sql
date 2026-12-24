-- Stage 6b · video calls.
-- 1) Settings → Связь: «Запасной способ» is a way to hold the call (audio / other video service / WhatsApp),
--    not only a provider, so it gets its own column. init_lawyer_settings writes it from config/business.js.
-- 2) video_rooms: which room the video service opened for a consultation. Written and read only by the
--    server (service task); the browser never sees host links or room names it was not given.

alter table public.lawyer_settings add column backup_channel public.connection_channel;
update public.lawyer_settings set backup_channel = 'audio' where id;
alter table public.lawyer_settings alter column backup_channel set not null;
alter table public.lawyer_settings add constraint lawyer_settings_backup_channel
  check (backup_channel in ('audio', 'video_backup', 'whatsapp'));

create or replace function public.init_lawyer_settings(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.lawyer_settings (
    video_provider, backup_provider, default_channel, backup_channel, suggest_audio, suggest_audio_after_seconds,
    offer_whatsapp, slot_minutes, break_minutes, min_hours_before, days_ahead,
    retention_transcript_days, retention_ai_log_days, retention_receipts_days, retention_documents_days)
  values (
    p ->> 'videoProvider', p ->> 'backupProvider', (p ->> 'defaultChannel')::public.connection_channel,
    coalesce(p ->> 'backupChannel', 'audio')::public.connection_channel,
    (p ->> 'suggestAudio')::boolean, (p ->> 'suggestAudioAfterSeconds')::int, (p ->> 'offerWhatsapp')::boolean,
    (p ->> 'slotMinutes')::int, (p ->> 'breakMinutes')::int, (p ->> 'minHoursBefore')::int, (p ->> 'daysAhead')::int,
    (p ->> 'retentionTranscriptDays')::int, (p ->> 'retentionAiLogDays')::int,
    (p ->> 'retentionReceiptsDays')::int, (p ->> 'retentionDocumentsDays')::int)
  on conflict (id) do nothing;
  insert into public.schedule_weekdays (weekday) select g from generate_series(1, 7) g on conflict do nothing;
end $$;
revoke all on function public.init_lawyer_settings(jsonb) from public, anon, authenticated;
grant execute on function public.init_lawyer_settings(jsonb) to service_role;

create table public.video_rooms (
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  provider text not null check (provider in ('daily', 'whereby')),
  room_name text not null check (length(room_name) between 1 and 200),
  room_url text not null check (room_url ~ '^https://'),
  host_url text check (host_url ~ '^https://'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (consultation_id, provider)
);
alter table public.video_rooms enable row level security;
revoke all on public.video_rooms from public, anon, authenticated, service_role;
grant select, insert, delete on public.video_rooms to service_role;
