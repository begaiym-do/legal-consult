-- Settings → AI: one budget that only the lawyer changes, spend in total and by feature this month only,
-- the cleanup log readable by the lawyer and written only by the server.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

create function pg_temp.lawyer() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
  select set_config('role', 'authenticated', true);
$$;

insert into public.ai_usage_log (at, feature, model, cost_usd, outcome) values
  (now(), 'live-notes', 'm', 0.5, 'ok'), (now(), 'live-notes', 'm', 0.25, 'ok'), (now(), 'law-hints', 'm', 0.1, 'ok'),
  (now() - interval '40 days', 'law-hints', 'm', 9, 'ok');

select is(public.ai_total_month_spend(), 0.85::numeric, 'only this month counts');
select is((select ai_monthly_budget_usd from public.lawyer_settings), 0.00::numeric, 'no budget until the lawyer sets one');

select pg_temp.lawyer();
select is(public.ai_month_spend_by_feature() -> 'live-notes', '0.7500'::jsonb, 'spend by feature');
select lives_ok($$ update public.lawyer_settings set ai_monthly_budget_usd = 20 $$, 'the lawyer sets the budget');
select throws_ok($$ update public.lawyer_settings set ai_monthly_budget_usd = -1 $$, '23514', null, 'not below zero');
select lives_ok($$ update public.lawyer_settings set retention_documents_days = null, retention_receipts_days = 90 $$,
  'retention: empty means keep');
select throws_ok($$ select public.record_cleanup('{}') $$, '42501', null, 'the lawyer cannot write the cleanup log');
reset role;

select lives_ok($$ select public.record_cleanup('{"aiLog": 1}'); select public.record_cleanup('{"aiLog": 2}') $$, 'the server writes it');
select pg_temp.lawyer();
select is((select result ->> 'aiLog' from public.cleanup_runs order by id desc limit 1), '2', 'the lawyer reads the last run');
reset role;

set local role anon;
select throws_ok($$ select public.ai_month_spend_by_feature() $$, '42501', null, 'a visitor cannot');
select * from finish();
rollback;
