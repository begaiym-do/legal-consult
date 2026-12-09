-- 000100 · Extensions, private schema, enumerations.
-- private: helper functions that the API (PostgREST) never exposes.

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated, service_role;
grant usage on schema private to authenticated, service_role;

-- Consultation life: scheduled → waiting (client in the room) → live → ended; or cancelled.
create type public.consultation_status as enum ('scheduled', 'waiting', 'live', 'ended', 'cancelled');

-- How a consultation is held. video: site video (main provider); video_backup: backup provider (Whereby);
-- audio: same service without cameras; whatsapp: lawyer calls the client in WhatsApp, timer stays on the site.
create type public.connection_channel as enum ('video', 'video_backup', 'audio', 'whatsapp');

-- Payment: unpaid (consultation ended) → pending (receipt sent) → confirmed / rejected («платёж не найден»);
-- paid_no_receipt: the lawyer marked it paid without a receipt.
create type public.payment_status as enum ('unpaid', 'pending', 'confirmed', 'rejected', 'paid_no_receipt');

-- Who changed the connection.
create type public.event_actor as enum ('lawyer', 'client', 'system');

grant usage on type public.consultation_status, public.connection_channel, public.payment_status, public.event_actor
  to authenticated, service_role;
