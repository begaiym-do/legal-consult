-- 000200 · Helpers: who is the lawyer, is the authenticator code fresh, error raising, shared triggers.

-- Raise an application error. The site translates the text code (server/db/errors.js).
-- detail: extra data as JSON text, e.g. {"attemptsLeft": 2}.
create function private.fail(code text, detail jsonb default null) returns void
language plpgsql as $$
begin
  raise exception using errcode = 'P0001', message = code, detail = coalesce(detail::text, '');
end $$;

-- The lawyer: role 'lawyer' in app_metadata (set by admin/01_make_lawyer.sql) AND a session after the
-- Google Authenticator code (aal2). Without the code the cabinet sees nothing.
create function private.is_lawyer() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'lawyer'
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
$$;

-- Fresh authenticator code: a 'totp' entry in amr not older than max_age_seconds (default 5 minutes).
create function private.totp_fresh(max_age_seconds int default 300) returns boolean
language sql stable as $$
  select exists (
    select 1 from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) a
    where a ->> 'method' = 'totp'
      and (a ->> 'timestamp')::bigint >= extract(epoch from now())::bigint - max_age_seconds
  )
$$;

create function private.require_lawyer() returns void
language plpgsql stable as $$
begin
  if not private.is_lawyer() then perform private.fail('FORBIDDEN'); end if;
end $$;

-- Server functions need no check inside: only service_role (the site's secret key) may execute them.

create function private.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Append-only tables: no update, no direct delete. Rows go away only together with their consultation
-- (cascade from the retention cleanup), which runs inside another trigger (depth > 1).
create function private.forbid_change() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' and pg_trigger_depth() > 1 then
    return old;
  end if;
  perform private.fail('APPEND_ONLY');
  return null;
end $$;

-- Hash of a secret for storage: room codes, e-mail codes (bcrypt, slow on purpose).
create function private.hash_code(code text) returns text
language sql volatile as $$ select extensions.crypt(code, extensions.gen_salt('bf', 8)) $$;

create function private.code_matches(code text, hashed text) returns boolean
language sql stable as $$ select hashed is not null and extensions.crypt(code, hashed) = hashed $$;

-- Random digits, e.g. a 4-digit room code or a 6-digit payment code.
create function private.random_digits(n int) returns text
language sql volatile as $$
  select string_agg(((get_byte(b, i * 2) * 256 + get_byte(b, i * 2 + 1)) % 10)::text, '')
  from extensions.gen_random_bytes(n * 2) b, generate_series(0, n - 1) i
$$;

-- Random link-safe text for the room address (/room/<slug>).
create function private.random_slug(n int default 10) returns text
language sql volatile as $$
  select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', 1 + (get_byte(b, i) % 31), 1), '')
  from extensions.gen_random_bytes(n) b, generate_series(0, n - 1) i
$$;

revoke all on all functions in schema private from public, anon, authenticated, service_role;
grant execute on function private.is_lawyer(), private.totp_fresh(int) to authenticated;
-- Triggers run as the caller and use fail() to say why a change is refused (e.g. APPEND_ONLY).
grant execute on function private.fail(text, jsonb) to authenticated, service_role;
