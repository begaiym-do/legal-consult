-- Stage 5b: the AI log keeps the prompt version (no texts), «Что подготовить» keeps hints and the Kyrgyz version.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

select has_column('public', 'ai_usage_log', 'prompt_version', 'AI log: prompt version');
select hasnt_column('public', 'ai_usage_log', 'prompt', 'AI log: no request text');
select has_column('public', 'prep_checklist', 'item_ky', 'checklist: Kyrgyz item');

select set_config('role', 'service_role', true);
select lives_ok($$ insert into public.ai_usage_log (feature, model, prompt_version, outcome) values ('intake-helper', 'm', 1, 'ok') $$,
  'server writes the AI log with a version');
select lives_ok($$ insert into public.prep_checklist (consultation_id, item, hint, item_ky, by_ai, position)
  select id, 'Договор', 'если есть', 'Келишим', true, 0 from public.consultations limit 1 $$, 'server saves an AI list');
select throws_ok($$ insert into public.prep_checklist (consultation_id, item, item_ky, position)
  select id, 'x', repeat('я', 301), 1 from public.consultations limit 1 $$, '23514', null, 'Kyrgyz item is limited');
reset role;

select * from finish();
rollback;
