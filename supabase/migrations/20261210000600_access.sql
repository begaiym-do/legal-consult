-- 000600 · Access: client accounts (password + e-mail code, spec 3.7), client sessions, room code attempts,
-- e-mail codes, password resets, AI usage log. Codes, tokens and sessions are stored only as hashes.

-- Client account. The password hash is made on the server (Node.js scrypt) — the database never sees a password.
create table public.client_accounts (
  client_id uuid primary key references public.clients (id) on delete cascade,
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  password_hash text not null check (password_hash like 'scrypt$%'),
  email_verified_at timestamptz,
  failed_logins int not null default 0,
  locked_until timestamptz,
  password_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create unique index client_accounts_email on public.client_accounts (lower(email));

-- 6-digit code from the letter: login or signup. A new code cancels the old one.
create table public.email_codes (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients (id) on delete cascade,
  purpose text not null check (purpose in ('login', 'signup')),
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index email_codes_client on public.email_codes (client_id, purpose);

-- «Забыли пароль»: one-time link. token_hash = SHA-256 of the random token in the letter.
create table public.password_resets (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients (id) on delete cascade,
  token_hash bytea not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- Client session: random 32-byte token in the cookie, its SHA-256 here.
-- kind 'account' — after the e-mail code; 'room' — after the room code (only that consultation).
create table public.client_sessions (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients (id) on delete cascade,
  token_hash bytea not null unique,
  kind text not null check (kind in ('account', 'room')),
  consultation_id uuid references public.consultations (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  check (kind <> 'room' or consultation_id is not null)
);
create index client_sessions_client on public.client_sessions (client_id);

-- Room code attempts (pause after too many wrong codes). ip_hash: SHA-256 of the address, never the address.
create table public.room_code_attempts (
  id bigint generated always as identity primary key,
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  ip_hash text,
  success boolean not null,
  at timestamptz not null default clock_timestamp()
);
create index room_code_attempts_consultation on public.room_code_attempts (consultation_id, at);

-- What the AI did and what it cost. Never the text of a conversation.
create table public.ai_usage_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  feature text not null,
  model text not null,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  cost_usd numeric(10, 5) not null default 0,
  consultation_id uuid references public.consultations (id) on delete set null,
  outcome text not null check (outcome in ('ok', 'error', 'invalid', 'off', 'budget')),
  error_code text
);
create index ai_usage_log_at on public.ai_usage_log (at);

alter table public.client_accounts enable row level security;
alter table public.email_codes enable row level security;
alter table public.password_resets enable row level security;
alter table public.client_sessions enable row level security;
alter table public.room_code_attempts enable row level security;
alter table public.ai_usage_log enable row level security;

revoke all on public.client_accounts, public.email_codes, public.password_resets, public.client_sessions,
  public.room_code_attempts, public.ai_usage_log from anon, authenticated, service_role;
-- Lawyer sees the client's e-mail (no password hash) and the AI log.
grant select (client_id, email, email_verified_at, created_at) on public.client_accounts to authenticated;
grant select on public.ai_usage_log to authenticated;
-- Server: writes the AI log. Codes, sessions and accounts change only through functions (001000).
grant select, insert on public.ai_usage_log to service_role;
