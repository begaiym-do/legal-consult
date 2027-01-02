-- AI in the room: the client picks the subtitle language only for their own consultation; only the server writes
-- translations and marks; the lawyer reads them.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select is((select caption_lang from public.consultations where id = '10000000-0000-4000-8000-000000000002'), 'none', 'subtitles start without translation');

set local role service_role;
select is(public.set_caption_lang('10000000-0000-4000-8000-000000000002',
  (select client_id from public.consultations where id = '10000000-0000-4000-8000-000000000002'), 'ky'), 'ky', 'the client chooses Kyrgyz');
select throws_ok($$ select public.set_caption_lang('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-9000-000000000099', 'ky') $$,
  'P0001', 'NOT_FOUND', 'someone else cannot change it');
select throws_ok($$ select public.set_caption_lang('10000000-0000-4000-8000-000000000002',
  (select client_id from public.consultations where id = '10000000-0000-4000-8000-000000000002'), 'en') $$,
  'P0001', 'BAD_INPUT', 'only none or ky');

insert into public.transcript_segments (consultation_id, speaker, lang, text, started_ms)
values ('10000000-0000-4000-8000-000000000002', 'client', 'ru', 'Уволили 28 ноября', 1000);
update public.transcript_segments set translation = 'Жумуштан бошотушту', tags = '{date}',
  marks = '[{"kind":"date","text":"28 ноября"}]' where consultation_id = '10000000-0000-4000-8000-000000000002';
select is((select marks->0->>'text' from public.transcript_segments where consultation_id = '10000000-0000-4000-8000-000000000002'),
  '28 ноября', 'the server keeps the marks');
reset role;

select throws_ok($$ update public.transcript_segments set marks = '{}'::jsonb $$, '23514', null, 'marks are always a list');

set local role authenticated;
select throws_ok($$ update public.transcript_segments set translation = 'x' $$, '42501', null, 'nobody else writes translations');
reset role;

select * from finish();
rollback;
