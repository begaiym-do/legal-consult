-- 20270105000100 · Stage 11: the client changes the e-mail or the password in «Мои данные», confirmed by a code
-- from a letter (10 minutes, 3 tries, a new code cancels the old one — as the login code).
-- The new e-mail, or the hash of the new password, waits next to the code until the code is right.
-- Server only (service_role): the server checks the current password (scrypt) before it asks for a code.

alter table public.email_codes drop constraint if exists email_codes_purpose_check;
alter table public.email_codes add constraint email_codes_purpose_check
  check (purpose in ('login', 'signup', 'email', 'password'));
alter table public.email_codes add column pending_value text check (char_length(pending_value) <= 512);

-- Starts a change: {"ok": true, "code", "sendTo"} | {"ok": false, "error": "TOO_OFTEN", "retryAfter"} | "EMAIL_TAKEN".
-- p_value: the new e-mail ('email') or the new password hash ('password'); null — send the code again for the
-- change that is waiting. The code for a new e-mail goes to that e-mail (so we know it is the client's).
create function public.start_account_change(p_client_id uuid, p_kind text, p_value text,
  p_digits int, p_minutes int, p_resend_seconds int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_last public.email_codes;
  v_value text := nullif(trim(coalesce(p_value, '')), '');
  v_code text;
  v_email text;
begin
  if p_kind not in ('email', 'password') or p_digits not between 4 and 8 then perform private.fail('BAD_INPUT'); end if;
  select email into v_email from public.client_accounts where client_id = p_client_id and email_verified_at is not null;
  if v_email is null then perform private.fail('NOT_FOUND'); end if;
  select * into v_last from public.email_codes where client_id = p_client_id and purpose = p_kind
  order by created_at desc limit 1;
  if v_value is null then
    -- «Прислать ещё раз»: only while the change is still waiting
    if v_last.id is null or v_last.used_at is not null or v_last.expires_at <= now() then
      return jsonb_build_object('ok', false, 'error', 'CODE_EXPIRED');
    end if;
    v_value := v_last.pending_value;
  end if;
  if p_kind = 'email' then
    if v_value !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_value) > 254 then perform private.fail('BAD_INPUT'); end if;
    if exists (select 1 from public.client_accounts where lower(email) = lower(v_value) and client_id <> p_client_id) then
      return jsonb_build_object('ok', false, 'error', 'EMAIL_TAKEN');
    end if;
  elsif v_value not like 'scrypt$%' then
    perform private.fail('BAD_INPUT');
  end if;
  if v_last.created_at > now() - make_interval(secs => p_resend_seconds) then
    return jsonb_build_object('ok', false, 'error', 'TOO_OFTEN', 'retryAfter', v_last.created_at + make_interval(secs => p_resend_seconds));
  end if;
  update public.email_codes set used_at = now() where client_id = p_client_id and purpose = p_kind and used_at is null;
  v_code := private.random_digits(p_digits);
  insert into public.email_codes (client_id, purpose, code_hash, expires_at, pending_value)
  values (p_client_id, p_kind, private.hash_code(v_code), now() + make_interval(mins => p_minutes), v_value);
  return jsonb_build_object('ok', true, 'code', v_code, 'sendTo', case when p_kind = 'email' then v_value else v_email end);
end $$;

-- Finishes a change with the code. {"ok": true, "oldEmail", "newEmail"} | "WRONG_CODE" (attemptsLeft) | "CODE_EXPIRED" |
-- "EMAIL_TAKEN". A new password closes every other session of the client; the one with p_keep_token_hash stays.
create function public.finish_account_change(p_client_id uuid, p_kind text, p_code text, p_max_attempts int,
  p_keep_token_hash bytea) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  e public.email_codes;
  v_old text;
begin
  if p_kind not in ('email', 'password') then perform private.fail('BAD_INPUT'); end if;
  select * into e from public.email_codes
  where client_id = p_client_id and purpose = p_kind and used_at is null and expires_at > now()
  order by created_at desc limit 1 for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'CODE_EXPIRED'); end if;
  if not private.code_matches(p_code, e.code_hash) then
    if e.attempts + 1 >= p_max_attempts then
      update public.email_codes set attempts = attempts + 1, used_at = now(), pending_value = null where id = e.id;
      return jsonb_build_object('ok', false, 'error', 'CODE_EXPIRED');
    end if;
    update public.email_codes set attempts = attempts + 1 where id = e.id;
    return jsonb_build_object('ok', false, 'error', 'WRONG_CODE', 'attemptsLeft', p_max_attempts - e.attempts - 1);
  end if;
  update public.email_codes set used_at = now(), pending_value = null where id = e.id;
  select email into v_old from public.client_accounts where client_id = p_client_id for update;
  if p_kind = 'email' then
    if exists (select 1 from public.client_accounts where lower(email) = lower(e.pending_value) and client_id <> p_client_id) then
      return jsonb_build_object('ok', false, 'error', 'EMAIL_TAKEN');
    end if;
    update public.client_accounts set email = e.pending_value where client_id = p_client_id;
    return jsonb_build_object('ok', true, 'oldEmail', v_old, 'newEmail', e.pending_value);
  end if;
  update public.client_accounts set password_hash = e.pending_value, password_changed_at = now(),
    failed_logins = 0, locked_until = null where client_id = p_client_id;
  update public.client_sessions set revoked_at = now()
  where client_id = p_client_id and revoked_at is null and token_hash is distinct from p_keep_token_hash;
  return jsonb_build_object('ok', true, 'oldEmail', v_old, 'newEmail', v_old);
end $$;

-- The e-mail and the password hash of this client, for «Мои данные» and the current password check.
create function public.client_account_of(p_client_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', a.email, 'passwordHash', a.password_hash, 'lockedUntil', a.locked_until)
  from public.client_accounts a where a.client_id = p_client_id and a.email_verified_at is not null
$$;

revoke all on function public.start_account_change(uuid, text, text, int, int, int),
  public.finish_account_change(uuid, text, text, int, bytea), public.client_account_of(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.start_account_change(uuid, text, text, int, int, int),
  public.finish_account_change(uuid, text, text, int, bytea), public.client_account_of(uuid)
  to service_role;
