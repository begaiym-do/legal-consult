-- 001300 · AI core: one switch per AI feature (off by default), model tier, prompt version, monthly budget;
-- AI jobs queue. Features are listed by the site (src/lib/ai-features); a row appears when the lawyer
-- first changes a feature in Settings → AI. No row = off.

create table public.ai_features (
  id text primary key check (id ~ '^[a-z][a-z0-9-]{1,40}$'),
  enabled boolean not null default false,
  model_tier text not null default 'fast' check (model_tier in ('fast', 'careful')),
  prompt_version int not null default 1 check (prompt_version > 0),
  monthly_budget_usd numeric(10, 2) not null default 0 check (monthly_budget_usd >= 0),
  updated_at timestamptz not null default now()
);
create trigger ai_features_updated before update on public.ai_features
  for each row execute function private.set_updated_at();

create table public.ai_jobs (
  id uuid primary key default gen_random_uuid(),
  feature text not null,
  consultation_id uuid references public.consultations (id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  attempts int not null default 0 check (attempts >= 0),
  error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ai_jobs_status on public.ai_jobs (status, created_at);
create trigger ai_jobs_updated before update on public.ai_jobs
  for each row execute function private.set_updated_at();

alter table public.ai_usage_log add column job_id uuid references public.ai_jobs (id) on delete set null;

-- Money spent this month by a feature (for the budget check), USD.
create function public.ai_month_spend(p_feature text) returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(cost_usd), 0) from public.ai_usage_log
  where feature = p_feature and at >= date_trunc('month', now() at time zone private.site_tz()) at time zone private.site_tz()
$$;

alter table public.ai_features enable row level security;
alter table public.ai_jobs enable row level security;
revoke all on public.ai_features, public.ai_jobs from anon, authenticated, service_role;
grant select, insert, update on public.ai_features to authenticated;
grant select on public.ai_jobs to authenticated;
grant select on public.ai_features to service_role;
grant select, insert, update on public.ai_jobs to service_role;
create policy lawyer_all on public.ai_features for all to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());
create policy lawyer_read on public.ai_jobs for select to authenticated using (private.is_lawyer());

revoke all on function public.ai_month_spend(text) from public, anon, authenticated, service_role;
grant execute on function public.ai_month_spend(text) to authenticated, service_role;
