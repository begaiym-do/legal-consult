-- 000400 · Clients, consultations, laws opened in a consultation, connection log.

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  whatsapp text not null unique check (whatsapp ~ '^\+996\d{9}$'),
  created_at timestamptz not null default now()
);

create table public.consultations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  starts_at timestamptz not null,
  duration_minutes int not null check (duration_minutes between 5 and 240),
  -- planned end + break: two consultations can never overlap (constraint below)
  blocked_until timestamptz not null,
  topic text check (char_length(topic) <= 120),
  problem text check (char_length(problem) <= 300),
  booked_by text not null check (booked_by in ('client', 'lawyer')),
  agreement_version int check (agreement_version > 0),
  channel public.connection_channel,              -- null = as in the settings
  doc_url text check (doc_url ~ '^https://docs\.google\.com/'),
  status public.consultation_status not null default 'scheduled',
  room_slug text not null unique,
  room_code_hash text not null,
  current_channel public.connection_channel,
  started_at timestamptz,
  ended_at timestamptz,
  billed_minutes int check (billed_minutes >= 0),
  price_per_minute int not null check (price_per_minute > 0),
  amount int check (amount >= 0),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  check (blocked_until > starts_at),
  check (booked_by <> 'client' or (problem is not null and agreement_version is not null)),
  constraint consultations_no_overlap exclude using gist (tstzrange(starts_at, blocked_until) with &&)
    where (status <> 'cancelled')
);
create index consultations_client on public.consultations (client_id);
create index consultations_starts on public.consultations (starts_at);

-- Laws the lawyer opened in the room (tab «Закон»).
create table public.consultation_laws (
  id bigint generated always as identity primary key,
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  title text not null check (char_length(title) <= 300),
  url text not null check (url ~ '^https://'),
  added_at timestamptz not null default now()
);
create index consultation_laws_consultation on public.consultation_laws (consultation_id);

-- Every switch of the connection. Append-only.
create table public.connection_events (
  id bigint generated always as identity primary key,
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  at timestamptz not null default now(),
  from_channel public.connection_channel,
  to_channel public.connection_channel not null,
  reason text check (char_length(reason) <= 200),
  actor public.event_actor not null
);
create index connection_events_consultation on public.connection_events (consultation_id);
create trigger connection_events_append_only before update or delete on public.connection_events
  for each row execute function private.forbid_change();

alter table public.clients enable row level security;
alter table public.consultations enable row level security;
alter table public.consultation_laws enable row level security;
alter table public.connection_events enable row level security;

revoke all on public.clients, public.consultations, public.consultation_laws, public.connection_events
  from anon, authenticated, service_role;
-- Lawyer: reads everything; changes only harmless fields. Status, time, codes and money — only via functions.
grant select on public.clients, public.consultations, public.consultation_laws, public.connection_events to authenticated;
grant update (name) on public.clients to authenticated;
grant update (topic, doc_url, channel) on public.consultations to authenticated;
grant insert (consultation_id, title, url), delete on public.consultation_laws to authenticated;
-- Server: reads for the client's own pages (always filtered by client_id from the session).
grant select on public.clients, public.consultations, public.consultation_laws to service_role;
