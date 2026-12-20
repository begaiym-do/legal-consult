-- 001500 · Client's full story at booking (with the AI helper): up to 3 000 characters, short version,
-- answers to questions, topic, urgency, card for the lawyer.

create table public.consultation_intake (
  consultation_id uuid primary key references public.consultations (id) on delete cascade,
  full_story text not null check (char_length(full_story) <= 3000),
  short_version text check (char_length(short_version) <= 300),
  answers jsonb not null default '[]',
  topic text check (char_length(topic) <= 120),
  urgency text check (urgency in ('low', 'normal', 'high')),
  lawyer_card jsonb,
  ai_job_id uuid references public.ai_jobs (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger consultation_intake_updated before update on public.consultation_intake
  for each row execute function private.set_updated_at();

alter table public.consultation_intake enable row level security;
revoke all on public.consultation_intake from anon, authenticated, service_role;
grant select on public.consultation_intake to authenticated;
grant select, insert, update on public.consultation_intake to service_role;
create policy lawyer_read on public.consultation_intake for select to authenticated using (private.is_lawyer());
