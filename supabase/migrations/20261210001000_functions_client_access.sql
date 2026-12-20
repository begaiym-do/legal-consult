-- 001000 · Client login (spec 3.7): signup, password check result, e-mail codes, password reset, sessions.
-- Passwords are hashed and checked on the server (Node.js scrypt); the database keeps only the hash.
-- Wrong attempts return a result instead of an exception, so the counter is not rolled back.

-- Signup (ClientSignup). Links to an existing client with the same WhatsApp if that client has no account yet.
-- {"ok": true, "clientId"} or {"ok": false, "error": "EMAIL_TAKEN" | "WHATSAPP_TAKEN"}.
create function public.client_signup(p_name text, p_whatsapp text, p_email text, p_password_hash text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_client uuid;
  v_existing public.client_accounts;
begin
  if coalesce(trim(p_name), '') = '' or p_whatsapp !~ '^\+996\d{9}$' then perform private.fail('BAD_INPUT'); end if;
  select * into v_existing from public.client_accounts where lower(email) = lower(trim(p_email));
  if found and v_existing.email_verified_at is not null then
    return jsonb_build_object('ok', false, 'error', 'EMAIL_TAKEN');
  end if;
  if found then
    -- an unfinished signup with this e-mail: start again
    delete from public.client_accounts where client_id = v_existing.client_id;
  end if;
  select id into v_client from public.clients where whatsapp = p_whatsapp;
  if v_client is not null and exists (select 1 from public.client_accounts a where a.client_id = v_client) then
    return jsonb_build_object('ok', false, 'error', 'WHATSAPP_TAKEN');
  end if;
  if v_client is null then
    insert into public.clients (name, whatsapp) values (trim(p_name), p_whatsapp) returning id into v_client;
  end if;
  insert into public.client_accounts (client_id, email, password_hash) values (v_client, trim(p_email), p_password_hash);
  return jsonb_build_object('ok', true, 'clientId', v_client);
end $$;

-- Data for the password check (ClientLogin). null if there is no such e-mail — the site answers the same way.
create function public.client_login_lookup(p_email text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('clientId', a.client_id, 'passwordHash', a.password_hash,
    'verified', a.email_verified_at is not null, 'lockedUntil', a.locked_until)
  from public.client_accounts a where lower(a.email) = lower(trim(p_email))
$$;

-- Records the result of the password check. After p_max_attempts wrong passwords in a row — pause.
-- {"ok": true} | {"ok": false, "error": "WRONG_PASSWORD", "attemptsLeft"} | {"ok": false, "error": "LOCKED", "until"}.
create function public.client_login_result(p_client_id uuid, p_ok boolean, p_max_attempts int, p_lock_minutes int)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.client_accounts;
begin
  select * into a from public.client_accounts where client_id = p_client_id for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'WRONG_PASSWORD'); end if;
  if a.locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'LOCKED', 'until', a.locked_until);
  end if;
  if p_ok then
    update public.client_accounts set failed_logins = 0, locked_until = null where client_id = p_client_id;
    return jsonb_build_object('ok', true);
  end if;
  if a.failed_logins + 1 >= p_max_attempts then
    update public.client_accounts set failed_logins = 0, locked_until = now() + make_interval(mins => p_lock_minutes)
    where client_id = p_client_id;
    return jsonb_build_object('ok', false, 'error', 'LOCKED', 'until', now() + make_interval(mins => p_lock_minutes));
  end if;
  update public.client_accounts set failed_logins = failed_logins + 1 where client_id = p_client_id;
  return jsonb_build_object('ok', false, 'error', 'WRONG_PASSWORD', 'attemptsLeft', p_max_attempts - a.failed_logins - 1);
end $$;

-- New e-mail code (the server sends it by letter). Cancels earlier codes for the same purpose.
-- {"ok": true, "code"} | {"ok": false, "error": "TOO_OFTEN", "retryAfter"}.
create function public.issue_email_code(p_client_id uuid, p_purpose text, p_digits int, p_minutes int, p_resend_seconds int)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_last timestamptz;
  v_code text;
begin
  if p_purpose not in ('login', 'signup') or p_digits not between 4 and 8 then perform private.fail('BAD_INPUT'); end if;
  select max(created_at) into v_last from public.email_codes where client_id = p_client_id and purpose = p_purpose;
  if v_last > now() - make_interval(secs => p_resend_seconds) then
    return jsonb_build_object('ok', false, 'error', 'TOO_OFTEN', 'retryAfter', v_last + make_interval(secs => p_resend_seconds));
  end if;
  update public.email_codes set used_at = now()
  where client_id = p_client_id and purpose = p_purpose and used_at is null;
  v_code := private.random_digits(p_digits);
  insert into public.email_codes (client_id, purpose, code_hash, expires_at)
  values (p_client_id, p_purpose, private.hash_code(v_code), now() + make_interval(mins => p_minutes));
  return jsonb_build_object('ok', true, 'code', v_code);
end $$;

-- Checks the e-mail code (ClientLoginCode, ClientSignupVerify). After p_max_attempts wrong codes it burns.
-- {"ok": true} | {"ok": false, "error": "WRONG_CODE", "attemptsLeft"} | {"ok": false, "error": "CODE_EXPIRED"}.
create function public.check_email_code(p_client_id uuid, p_purpose text, p_code text, p_max_attempts int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e public.email_codes;
begin
  select * into e from public.email_codes
  where client_id = p_client_id and purpose = p_purpose and used_at is null and expires_at > now()
  order by created_at desc limit 1 for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'CODE_EXPIRED'); end if;
  if private.code_matches(p_code, e.code_hash) then
    update public.email_codes set used_at = now() where id = e.id;
    if p_purpose = 'signup' then
      update public.client_accounts set email_verified_at = now() where client_id = p_client_id and email_verified_at is null;
    end if;
    return jsonb_build_object('ok', true);
  end if;
  if e.attempts + 1 >= p_max_attempts then
    update public.email_codes set attempts = attempts + 1, used_at = now() where id = e.id;
    return jsonb_build_object('ok', false, 'error', 'CODE_EXPIRED');
  end if;
  update public.email_codes set attempts = attempts + 1 where id = e.id;
  return jsonb_build_object('ok', false, 'error', 'WRONG_CODE', 'attemptsLeft', p_max_attempts - e.attempts - 1);
end $$;

-- «Забыли пароль»: stores the token hash if the e-mail exists. Returns the client id or null
-- (the site answers «ссылка отправлена» either way).
create function public.create_password_reset(p_email text, p_token_hash bytea, p_hours int) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_client uuid;
begin
  select client_id into v_client from public.client_accounts
  where lower(email) = lower(trim(p_email)) and email_verified_at is not null;
  if v_client is null then return null; end if;
  update public.password_resets set used_at = now() where client_id = v_client and used_at is null;
  insert into public.password_resets (client_id, token_hash, expires_at)
  values (v_client, p_token_hash, now() + make_interval(hours => p_hours));
  return v_client;
end $$;

-- New password by the link (ClientResetNew). Closes all earlier sessions of the client.
-- {"ok": true, "clientId"} | {"ok": false, "error": "LINK_INVALID"}.
create function public.reset_password(p_token_hash bytea, p_password_hash text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.password_resets;
begin
  select * into r from public.password_resets
  where token_hash = p_token_hash and used_at is null and expires_at > now() for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'LINK_INVALID'); end if;
  update public.password_resets set used_at = now() where id = r.id;
  update public.client_accounts set password_hash = p_password_hash, password_changed_at = now(),
    failed_logins = 0, locked_until = null where client_id = r.client_id;
  update public.client_sessions set revoked_at = now() where client_id = r.client_id and revoked_at is null;
  return jsonb_build_object('ok', true, 'clientId', r.client_id);
end $$;

-- Sessions: the server keeps the random token in the cookie and gives the database only its SHA-256.
create function public.create_client_session(
  p_client_id uuid, p_token_hash bytea, p_kind text, p_consultation_id uuid, p_days int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.client_sessions (client_id, token_hash, kind, consultation_id, expires_at)
  values (p_client_id, p_token_hash, p_kind, p_consultation_id, now() + make_interval(days => p_days));
end $$;

-- Who is this session? null if unknown, expired or closed.
create function public.get_session_client(p_token_hash bytea) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  s public.client_sessions;
  v_name text;
begin
  select * into s from public.client_sessions
  where token_hash = p_token_hash and revoked_at is null and expires_at > now();
  if not found then return null; end if;
  if s.last_seen_at < now() - interval '5 minutes' then
    update public.client_sessions set last_seen_at = now() where id = s.id;
  end if;
  select name into v_name from public.clients where id = s.client_id;
  return jsonb_build_object('clientId', s.client_id, 'kind', s.kind, 'consultationId', s.consultation_id, 'name', v_name);
end $$;

create function public.revoke_client_session(p_token_hash bytea) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.client_sessions set revoked_at = now() where token_hash = p_token_hash and revoked_at is null;
end $$;

revoke all on function public.client_signup(text, text, text, text), public.client_login_lookup(text),
  public.client_login_result(uuid, boolean, int, int), public.issue_email_code(uuid, text, int, int, int),
  public.check_email_code(uuid, text, text, int), public.create_password_reset(text, bytea, int),
  public.reset_password(bytea, text), public.create_client_session(uuid, bytea, text, uuid, int),
  public.get_session_client(bytea), public.revoke_client_session(bytea)
  from public, anon, authenticated, service_role;
grant execute on function public.client_signup(text, text, text, text), public.client_login_lookup(text),
  public.client_login_result(uuid, boolean, int, int), public.issue_email_code(uuid, text, int, int, int),
  public.check_email_code(uuid, text, text, int), public.create_password_reset(text, bytea, int),
  public.reset_password(bytea, text), public.create_client_session(uuid, bytea, text, uuid, int),
  public.get_session_client(bytea), public.revoke_client_session(bytea)
  to service_role;
