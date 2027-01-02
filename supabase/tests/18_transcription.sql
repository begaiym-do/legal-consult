-- Transcription by the lawyer's choice: only in a live consultation, «on» only with the client's consent 3,
-- phrases are kept only while it is on, and nobody but the lawyer switches it or writes phrases.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

create function pg_temp.lawyer(p_aal text) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object('role', 'authenticated',
    'sub', '00000000-0000-4000-9000-000000000001', 'aal', p_aal, 'app_metadata', '{"role":"lawyer"}'::jsonb)::text, true);
  select set_config('role', 'authenticated', true);
$$;

-- 002 is live now (as if the lawyer opened the room)
update public.consultations set status = 'live', started_at = now() where id = '10000000-0000-4000-8000-000000000002';

select is((select transcription from public.consultations where id = '10000000-0000-4000-8000-000000000002'), 'off', 'a consultation starts without transcription');
select is((select transcription_start from public.lawyer_settings limit 1), 'none', 'by default transcription is not offered at all (rooms as before)');

select pg_temp.lawyer('aal1');
select throws_ok($$ select public.set_transcription('10000000-0000-4000-8000-000000000002', 'on') $$, 'P0001', 'FORBIDDEN', 'without the code nothing switches');
reset role;

select pg_temp.lawyer('aal2');
select throws_ok($$ select public.set_transcription('10000000-0000-4000-8000-000000000002', 'on') $$, 'P0001', 'NO_CONSENT', 'no consent 3 — no transcription');
select throws_ok($$ select public.add_transcript_segment('10000000-0000-4000-8000-000000000002', 'client', 'text', 0) $$,
  'P0001', 'TRANSCRIPTION_OFF', 'while off, a phrase is not kept');
reset role;

insert into public.consents (client_id, consultation_id, kind, version)
select client_id, id, 'transcript', 1 from public.consultations where id = '10000000-0000-4000-8000-000000000002';

select pg_temp.lawyer('aal2');
select is(public.set_transcription('10000000-0000-4000-8000-000000000002', 'on'), 'on', 'with consent the lawyer switches it on');
select ok(public.add_transcript_segment('10000000-0000-4000-8000-000000000002', 'client', '  Нас уволили 28 ноября ', 1500) > 0, 'a phrase is kept while on');
select public.set_transcription('10000000-0000-4000-8000-000000000002', 'paused');
select throws_ok($$ select public.add_transcript_segment('10000000-0000-4000-8000-000000000002', 'lawyer', 'text', 2000) $$,
  'P0001', 'TRANSCRIPTION_OFF', 'on pause nothing is kept');
select throws_ok($$ select public.set_transcription('10000000-0000-4000-8000-000000000001', 'on') $$, 'P0001', 'NO_CONSENT', 'an ended consultation without consent is refused');
reset role;

select is((select text from public.transcript_segments where consultation_id = '10000000-0000-4000-8000-000000000002'),
  'Нас уволили 28 ноября', 'exactly one phrase, trimmed');

select * from finish();
rollback;
