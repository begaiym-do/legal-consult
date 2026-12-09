-- Visitors (anon) have no rights at all; RLS is on for every table; nobody but the server runs server functions.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

select is(
  (select count(*)::int from information_schema.role_table_grants
   where grantee = 'anon' and table_schema in ('public', 'private')),
  0, 'anon: no rights on any table');

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname in ('public', 'private') and has_function_privilege('anon', p.oid, 'execute')),
  0, 'anon: cannot run any function');

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0, 'RLS is on in every public table');

select is(
  (select count(*)::int from pg_policies where schemaname = 'public' and 'anon' = any (roles)),
  0, 'no access rule mentions anon');

select ok(not has_function_privilege('authenticated', 'public.book_consultation(text, text, text, timestamptz, int, int, int, int)', 'execute')
  and not has_function_privilege('authenticated', 'public.get_session_client(bytea)', 'execute')
  and not has_function_privilege('authenticated', 'public.check_room_code(text, text, text, int, int)', 'execute'),
  'the lawyer token cannot call server-only functions');

select ok(not has_column_privilege('authenticated', 'public.client_accounts', 'password_hash', 'select')
  and not has_column_privilege('authenticated', 'public.consultations', 'room_code_hash', 'update')
  and not has_column_privilege('authenticated', 'public.consultations', 'status', 'update')
  and not has_table_privilege('authenticated', 'public.payments', 'update'),
  'the lawyer cannot read password hashes or change status, codes and money directly');

select * from finish();
rollback;
