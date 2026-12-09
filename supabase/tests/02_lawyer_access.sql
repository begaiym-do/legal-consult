-- The cabinet is visible only to the lawyer after the authenticator code (aal2);
-- requisites are saved only with a code entered not more than 5 minutes ago.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

create function pg_temp.login(p_role text, p_aal text, p_totp_age_seconds int) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object(
    'role', 'authenticated', 'sub', '00000000-0000-4000-9000-000000000001', 'aal', p_aal,
    'app_metadata', jsonb_build_object('role', p_role),
    'amr', jsonb_build_array(jsonb_build_object('method', 'totp',
      'timestamp', extract(epoch from now())::bigint - p_totp_age_seconds)))::text, true);
  select set_config('role', 'authenticated', true);
$$;

select pg_temp.login('lawyer', 'aal1', 0);
select is((select count(*)::int from public.consultations), 0, 'lawyer without the code (aal1) sees no consultations');
select is((select count(*)::int from public.payment_details), 0, 'lawyer without the code sees no requisites');
select throws_ok($$ select public.cancel_consultation('10000000-0000-4000-8000-000000000002') $$,
  'P0001', 'FORBIDDEN', 'lawyer without the code cannot cancel');

reset role;
select pg_temp.login('client', 'aal2', 0);
select is((select count(*)::int from public.clients), 0, 'a token without the lawyer role sees nothing');

reset role;
select pg_temp.login('lawyer', 'aal2', 600);
select cmp_ok((select count(*)::int from public.consultations), '>', 0, 'lawyer with the code sees consultations');
select throws_ok($$ update public.payment_details set recipient_name = 'Кто-то другой' $$, '42501', null,
  'requisites are not changed with a code older than 5 minutes');
reset role;

select pg_temp.login('lawyer', 'aal2', 30);
update public.payment_details set recipient_name = 'Токтакунов Н.';
reset role;
select is((select recipient_name from public.payment_details), 'Токтакунов Н.', 'requisites are saved with a fresh code');
select is((select count(*)::int from public.payment_details_history), 2, 'every version of the requisites is in the history');

-- even with full table rights (here: the database owner) the history cannot be changed or deleted
select throws_ok($$ delete from public.payment_details_history $$, 'P0001', 'APPEND_ONLY', 'the history cannot be deleted');

select throws_ok($$ update public.payment_details_history set snapshot = '{}' $$, 'P0001', 'APPEND_ONLY',
  'the history cannot be edited');

select * from finish();
rollback;
