-- Stage 13 · Settings → AI. One monthly AI budget for all features (owner decision: one sum, spec 13.7),
-- this month's spend in total and by feature, and a short log of the nightly cleanup runs.
-- ai_features.monthly_budget_usd stays but is no longer read: the budget is lawyer_settings.ai_monthly_budget_usd.

alter table public.lawyer_settings
  add column ai_monthly_budget_usd numeric(10, 2) not null default 0 check (ai_monthly_budget_usd between 0 and 100000);

-- Start of this month in the site's time zone.
create function private.month_start() returns timestamptz
language sql stable set search_path = '' as $$
  select date_trunc('month', now() at time zone private.site_tz()) at time zone private.site_tz()
$$;

-- Money all AI features spent this month, USD (the budget check of the gateway).
create function public.ai_total_month_spend() returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(cost_usd), 0) from public.ai_usage_log where at >= private.month_start()
$$;

-- This month's spend by feature for Settings → AI: { "live-notes": 0.48, ... }. Only the lawyer.
create function public.ai_month_spend_by_feature() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_lawyer() then
    perform private.fail('FORBIDDEN');
  end if;
  return coalesce((
    select jsonb_object_agg(feature, total) from (
      select feature, round(sum(cost_usd), 4) as total from public.ai_usage_log
      where at >= private.month_start() group by feature
    ) s
  ), '{}'::jsonb);
end $$;

-- The nightly cleanup keeps what it removed (numbers only, no names or texts); the last 30 runs.
create table public.cleanup_runs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  result jsonb not null check (jsonb_typeof(result) = 'object')
);
alter table public.cleanup_runs enable row level security;
revoke all on public.cleanup_runs from anon, authenticated, service_role;
grant select on public.cleanup_runs to authenticated;
grant select on public.cleanup_runs to service_role;
create policy lawyer_read on public.cleanup_runs for select to authenticated using (private.is_lawyer());

create function public.record_cleanup(p_result jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.cleanup_runs (result) values (p_result);
  delete from public.cleanup_runs where id not in (select id from public.cleanup_runs order by at desc, id desc limit 30);
end $$;

revoke all on function private.month_start(), public.ai_total_month_spend(), public.ai_month_spend_by_feature(),
  public.record_cleanup(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.ai_total_month_spend() to authenticated, service_role;
grant execute on function public.ai_month_spend_by_feature() to authenticated;
grant execute on function public.record_cleanup(jsonb) to service_role;
