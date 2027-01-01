-- Transcription by the lawyer's choice (owner's decision 2027-01-01): Daily's built-in speech recognition.
-- Each consultation is off, on or paused; the lawyer switches it in her room. Settings keep how a consultation
-- starts: none (the switch is not shown, rooms look as before), off (she switches it on) or on. «On» needs the client's consent 3 «Субтитры и расшифровка» (4.9) for this consultation.
-- Phrases are saved by the lawyer's page only while the transcription is on (paused: nothing is kept).

alter table public.consultations
  add column transcription text not null default 'off' check (transcription in ('off', 'on', 'paused'));

alter table public.lawyer_settings
  add column transcription_start text not null default 'none' check (transcription_start in ('none', 'off', 'on'));

-- Did the client agree to subtitles and transcription for this consultation?
create function private.transcript_consent(p_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.consents k join public.consultations c on c.client_id = k.client_id
    where c.id = p_id and k.kind = 'transcript' and (k.consultation_id = p_id or k.consultation_id is null)
  );
$$;

create function public.set_transcription(p_id uuid, p_state text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  if p_state not in ('off', 'on', 'paused') then perform private.fail('BAD_STATE'); end if;
  if p_state <> 'off' and not private.transcript_consent(p_id) then perform private.fail('NO_CONSENT'); end if;
  update public.consultations set transcription = p_state where id = p_id and status = 'live';
  if not found then perform private.fail('NOT_LIVE'); end if;
  return p_state;
end $$;

-- One finished phrase from the call. Refused unless the transcription is on right now.
create function public.add_transcript_segment(p_id uuid, p_speaker text, p_text text, p_started_ms int) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  perform private.require_lawyer();
  if not exists (select 1 from public.consultations where id = p_id and status = 'live' and transcription = 'on') then
    perform private.fail('TRANSCRIPTION_OFF');
  end if;
  if coalesce(trim(p_text), '') = '' then perform private.fail('BAD_INPUT'); end if;
  insert into public.transcript_segments (consultation_id, speaker, lang, text, started_ms)
  values (p_id, p_speaker, 'ru', left(trim(p_text), 5000), greatest(p_started_ms, 0))
  returning id into v_id;
  return v_id;
end $$;

revoke all on function private.transcript_consent(uuid), public.set_transcription(uuid, text),
  public.add_transcript_segment(uuid, text, text, int) from public, anon, authenticated, service_role;
grant execute on function public.set_transcription(uuid, text), public.add_transcript_segment(uuid, text, text, int) to authenticated;
