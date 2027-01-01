-- «Итоги консультации»: the lawyer starts an empty summary only for an ended consultation and only once;
-- template and title do not reset a review; steps are always a list; nobody else writes.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

create function pg_temp.lawyer() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
  select set_config('role', 'authenticated', true);
$$;

select pg_temp.lawyer();
select throws_ok($$ select public.start_manual_summary('10000000-0000-4000-8000-000000000002') $$,
  'P0001', 'NOT_ENDED', 'not before the consultation ended');
select lives_ok($$ select public.start_manual_summary('10000000-0000-4000-8000-000000000001');
                   select public.start_manual_summary('10000000-0000-4000-8000-000000000001') $$, 'twice is fine');
select is((select count(*)::int from public.consultation_summaries where consultation_id = '10000000-0000-4000-8000-000000000001' and not by_ai),
  1, 'one empty draft, marked as not by AI');

update public.consultation_summaries set summary = 'Коротко', template = 'demand', document_title = 'Требование'
where consultation_id = '10000000-0000-4000-8000-000000000001';
select lives_ok($$ select public.review_summary('10000000-0000-4000-8000-000000000001') $$, 'the lawyer reviews');
update public.consultation_summaries set template = 'complaint' where consultation_id = '10000000-0000-4000-8000-000000000001';
select is((select status from public.consultation_summaries where consultation_id = '10000000-0000-4000-8000-000000000001'),
  'reviewed', 'choosing a template alone keeps the review');
select throws_ok($$ update public.consultation_summaries set steps = '{}'::jsonb $$, '23514', null, 'steps are always a list');
reset role;

set local role anon;
select throws_ok($$ select public.start_manual_summary('10000000-0000-4000-8000-000000000004') $$, '42501', null, 'a visitor cannot');
reset role;

set local role service_role;
select lives_ok($$ insert into public.consultation_summaries (consultation_id, summary, steps, document, template, document_title)
  values ('10000000-0000-4000-8000-000000000004', 'ИИ', '[]', 'Текст', 'demand', 'Требование') $$, 'the server writes the AI draft');
reset role;

select * from finish();
rollback;
