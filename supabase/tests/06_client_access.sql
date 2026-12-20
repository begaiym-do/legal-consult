-- Client login (spec 3.7): signup, wrong passwords → pause, e-mail code burns after 3 wrong tries,
-- reset link is one-time and closes all sessions.
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

select set_config('role', 'service_role', true);
select is(public.client_signup('Айгуль', '+996555000009', 'AIGUL@example.com', 'scrypt$x') ->> 'error', 'EMAIL_TAKEN',
  'e-mail is unique regardless of letter case');
select is(public.client_signup('Элина', '+996555000002', 'elina@example.com', 'scrypt$x') ->> 'ok', 'true',
  'signup links to the client who booked before by WhatsApp');
select is((public.client_login_lookup('elina@example.com') ->> 'verified')::boolean, false, 'not verified until the code');

select is(public.issue_email_code('00000000-0000-4000-8000-000000000002', 'signup', 6, 10, 60) ->> 'ok', 'true', 'code issued');
select is(public.issue_email_code('00000000-0000-4000-8000-000000000002', 'signup', 6, 10, 60) ->> 'error', 'TOO_OFTEN',
  'no new code more often than once a minute');
select is(public.check_email_code('00000000-0000-4000-8000-000000000002', 'signup', '000000', 3) ->> 'attemptsLeft', '2',
  'wrong code: 2 attempts left');
select public.check_email_code('00000000-0000-4000-8000-000000000002', 'signup', '000000', 3);
select is(public.check_email_code('00000000-0000-4000-8000-000000000002', 'signup', '000000', 3) ->> 'error', 'CODE_EXPIRED',
  'third wrong code burns it');

select public.client_login_result('00000000-0000-4000-8000-000000000001', false, 5, 15) from generate_series(1, 4);
select is(public.client_login_result('00000000-0000-4000-8000-000000000001', false, 5, 15) ->> 'error', 'LOCKED',
  '5 wrong passwords in a row → pause');
select is(public.client_login_result('00000000-0000-4000-8000-000000000001', true, 5, 15) ->> 'error', 'LOCKED',
  'during the pause even the right password waits');

select public.create_client_session('00000000-0000-4000-8000-000000000001', '\x01'::bytea, 'account', null, 30);
select is(public.get_session_client('\x01'::bytea) ->> 'name', 'Айгуль С.', 'the session finds its client');
select is(public.create_password_reset('nobody@example.com', '\x02'::bytea, 1), null, 'unknown e-mail: nothing, same answer');
select public.create_password_reset('aigul@example.com', '\x03'::bytea, 1);
select is(public.reset_password('\x03'::bytea, 'scrypt$new') ->> 'ok', 'true', 'new password by the link');
select ok(public.reset_password('\x03'::bytea, 'scrypt$again') ->> 'error' = 'LINK_INVALID'
          and public.get_session_client('\x01'::bytea) is null,
  'the link works once and old sessions are closed');

select * from finish();
rollback;
