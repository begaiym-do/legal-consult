-- Stage 11: the client changes the e-mail or the password with a code from the letter.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

select set_config('role', 'service_role', true);
-- Айгуль (…001) has a verified account aigul@example.com (seed)
select is(public.start_account_change('00000000-0000-4000-8000-000000000001', 'email', 'aigul@example.com', 6, 10, 60) ->> 'ok',
  'true', 'the same e-mail in another case is still hers');
select is(public.start_account_change('00000000-0000-4000-8000-000000000001', 'email', 'new@example.com', 6, 10, 60) ->> 'error',
  'TOO_OFTEN', 'no new code more often than once a minute');
reset role;
update public.email_codes set created_at = now() - interval '2 minutes'
where client_id = '00000000-0000-4000-8000-000000000001' and purpose = 'email';
select set_config('role', 'service_role', true);
select is(public.start_account_change('00000000-0000-4000-8000-000000000001', 'email', 'new@example.com', 6, 10, 60) ->> 'sendTo',
  'new@example.com', 'the code for a new e-mail goes to the new e-mail');
select is(public.finish_account_change('00000000-0000-4000-8000-000000000001', 'email', '000000', 3, null) ->> 'attemptsLeft',
  '2', 'wrong code: 2 attempts left');
select is(public.client_account_of('00000000-0000-4000-8000-000000000001') ->> 'email',
  'aigul@example.com', 'without the code the e-mail stays');
select public.finish_account_change('00000000-0000-4000-8000-000000000001', 'email', '000000', 3, null);
select is(public.finish_account_change('00000000-0000-4000-8000-000000000001', 'email', '000000', 3, null) ->> 'error',
  'CODE_EXPIRED', 'third wrong code burns it');
reset role;
select is((select pending_value from public.email_codes where client_id = '00000000-0000-4000-8000-000000000001'
  and purpose = 'email' order by created_at desc limit 1), null, 'a burnt code forgets the new e-mail');
select set_config('role', 'service_role', true);

-- a code we know: put its hash in place of the random one
reset role;
update public.email_codes set created_at = now() - interval '2 minutes'
where client_id = '00000000-0000-4000-8000-000000000001' and purpose = 'email';
select set_config('role', 'service_role', true);
select public.start_account_change('00000000-0000-4000-8000-000000000001', 'email', 'New@Example.com', 6, 10, 60);
reset role;
update public.email_codes set code_hash = private.hash_code('123456')
where client_id = '00000000-0000-4000-8000-000000000001' and purpose = 'email' and used_at is null;
select set_config('role', 'service_role', true);
select is(public.finish_account_change('00000000-0000-4000-8000-000000000001', 'email', '123456', 3, null) ->> 'oldEmail',
  'aigul@example.com', 'the right code changes the e-mail and names the old one for the «почта изменена» letter');
select is(public.client_login_lookup('new@example.com') ->> 'clientId', '00000000-0000-4000-8000-000000000001',
  'she logs in with the new e-mail');

-- password: other sessions close, this one stays
select public.create_client_session('00000000-0000-4000-8000-000000000001', '\x11'::bytea, 'account', null, 30);
select public.create_client_session('00000000-0000-4000-8000-000000000001', '\x12'::bytea, 'account', null, 30);
select public.start_account_change('00000000-0000-4000-8000-000000000001', 'password', 'scrypt$changed', 6, 10, 60);
reset role;
update public.email_codes set code_hash = private.hash_code('654321')
where client_id = '00000000-0000-4000-8000-000000000001' and purpose = 'password' and used_at is null;
select set_config('role', 'service_role', true);
select public.finish_account_change('00000000-0000-4000-8000-000000000001', 'password', '654321', 3, '\x11'::bytea);
select ok(public.get_session_client('\x11'::bytea) is not null and public.get_session_client('\x12'::bytea) is null
  and (public.client_account_of('00000000-0000-4000-8000-000000000001') ->> 'passwordHash') = 'scrypt$changed',
  'a new password closes the other sessions and keeps this one');

select throws_ok($$ select public.start_account_change('00000000-0000-4000-8000-000000000001', 'password', 'plain', 6, 10, 60) $$,
  'P0001', null, 'a password is kept only as a hash');
select set_config('role', 'authenticated', true);
select throws_ok($$ select public.client_account_of('00000000-0000-4000-8000-000000000001') $$,
  '42501', null, 'only the server can read the account');

select * from finish();
rollback;
