-- 001700 · Transcript of the conversation (speech recognition) and facts found in it.
-- Never sent through Realtime: these tables are not added to the supabase_realtime publication.

create table public.transcript_segments (
  id bigint generated always as identity primary key,
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  speaker text not null check (speaker in ('lawyer', 'client')),
  lang text not null check (lang in ('ru', 'ky')),
  text text not null check (char_length(text) <= 5000),
  translation text check (char_length(translation) <= 5000),
  tags text[] not null default '{}',
  started_ms int not null check (started_ms >= 0),
  created_at timestamptz not null default now()
);
create index transcript_segments_consultation on public.transcript_segments (consultation_id, started_ms);

create table public.consultation_facts (
  id bigint generated always as identity primary key,
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  kind text not null check (kind in ('date', 'amount', 'person', 'organization', 'law', 'deadline', 'other')),
  text text not null check (char_length(text) <= 500),
  segment_id bigint references public.transcript_segments (id) on delete set null,
  created_at timestamptz not null default now()
);
create index consultation_facts_consultation on public.consultation_facts (consultation_id);

alter table public.transcript_segments enable row level security;
alter table public.consultation_facts enable row level security;
revoke all on public.transcript_segments, public.consultation_facts from anon, authenticated, service_role;
grant select on public.transcript_segments, public.consultation_facts to authenticated;
grant select, insert on public.transcript_segments, public.consultation_facts to service_role;
create policy lawyer_read on public.transcript_segments for select to authenticated using (private.is_lawyer());
create policy lawyer_read on public.consultation_facts for select to authenticated using (private.is_lawyer());
