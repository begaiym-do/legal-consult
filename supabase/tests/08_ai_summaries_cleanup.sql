-- Summary: client sees only «sent»; any edit after review needs a new review. Retention, rate limits, AI switches.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

create function pg_temp.lawyer() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
  select set_config('role', 'authenticated', true);
$$;

insert into public.consultation_summaries (consultation_id, summary) values ('10000000-0000-4000-8000-000000000001', 'Черновик');
select pg_temp.lawyer();
select throws_ok($$ select public.send_summary('10000000-0000-4000-8000-000000000001') $$, 'P0001', 'WRONG_STATE',
  'a draft cannot be sent without review');
select lives_ok($$ select public.review_summary('10000000-0000-4000-8000-000000000001') $$, 'the lawyer reviews');
update public.consultation_summaries set summary = 'Исправлено' where consultation_id = '10000000-0000-4000-8000-000000000001';
select is((select status from public.consultation_summaries), 'draft', 'an edit after review returns it to draft');
select lives_ok($$ select public.review_summary('10000000-0000-4000-8000-000000000001');
                   select public.send_summary('10000000-0000-4000-8000-000000000001') $$, 'review again and send');
select is((select count(*)::int from public.consultation_summaries where status = 'sent' and reviewed_at is not null), 1,
  'sent only after review');

reset role;
select is((select count(*)::int from public.ai_features where enabled), 0, 'every AI feature is off by default');
select ok(not exists (select 1 from pg_publication_tables
                      where tablename in ('transcript_segments', 'consultation_summaries', 'consultation_facts')),
  'transcript and summary are never in Realtime');

select set_config('role', 'service_role', true);
select is((public.hit_rate_limit('test:ip', 2, 60) ->> 'allowed')::boolean
       and (public.hit_rate_limit('test:ip', 2, 60) ->> 'allowed')::boolean
       and not (public.hit_rate_limit('test:ip', 2, 60) ->> 'allowed')::boolean, true, 'the third hit over a limit of 2 is refused');

reset role;
insert into public.transcript_segments (consultation_id, speaker, lang, text, started_ms)
values ('10000000-0000-4000-8000-000000000001', 'client', 'ru', 'Текст', 0);
select set_config('pz.summary_status_change', 'on', true);  -- test only: move «sent» 31 days back
update public.consultation_summaries set sent_at = now() - interval '31 days';
select set_config('pz.summary_status_change', 'off', true);
insert into public.ai_usage_log (at, feature, model, outcome) values (now() - interval '400 days', 'x', 'm', 'ok');
select set_config('role', 'service_role', true);
select results_eq($$ select (r ->> 'transcriptSegments')::int, (r ->> 'aiLog')::int from public.run_retention_cleanup() r $$,
  $$ values (1, 1) $$, 'cleanup removes old transcripts and old AI log rows');
reset role;
select is((select count(*)::int from public.transcript_segments), 0, 'the transcript is gone');

select * from finish();
rollback;
