-- 001800 · Consultation summary: draft (AI) → reviewed (lawyer) → sent (client sees it).
-- The client sees only «sent». Any edit of a reviewed summary returns it to draft: the lawyer reviews again.

create table public.consultation_summaries (
  consultation_id uuid primary key references public.consultations (id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'sent')),
  summary text not null default '' check (char_length(summary) <= 20000),
  steps jsonb not null default '[]',
  document text check (char_length(document) <= 50000),
  translation text check (char_length(translation) <= 50000),
  by_ai boolean not null default true,
  ai_job_id uuid references public.ai_jobs (id) on delete set null,
  reviewed_by uuid,
  reviewed_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function private.summary_edit_guard() returns trigger
language plpgsql as $$
begin
  if old.status = 'sent' and current_setting('pz.summary_status_change', true) is distinct from 'on' then
    perform private.fail('ALREADY_SENT');
  end if;
  if current_setting('pz.summary_status_change', true) is distinct from 'on'
     and (new.summary, new.steps, new.document, new.translation)
         is distinct from (old.summary, old.steps, old.document, old.translation) then
    new.status := 'draft';
    new.reviewed_by := null;
    new.reviewed_at := null;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger consultation_summaries_guard before update on public.consultation_summaries
  for each row execute function private.summary_edit_guard();

create function private.set_summary_status(p_id uuid, p_from text, p_to text) returns void
language plpgsql set search_path = '' as $$
declare v_count int;
begin
  perform set_config('pz.summary_status_change', 'on', true);
  update public.consultation_summaries set status = p_to,
    reviewed_by = case when p_to = 'reviewed' then auth.uid() else reviewed_by end,
    reviewed_at = case when p_to = 'reviewed' then now() else reviewed_at end,
    sent_at = case when p_to = 'sent' then now() else sent_at end
  where consultation_id = p_id and status = p_from;
  get diagnostics v_count = row_count;
  perform set_config('pz.summary_status_change', 'off', true);
  if v_count = 0 then perform private.fail('WRONG_STATE'); end if;
end $$;

-- «Проверено» — the lawyer read and approved the text.
create function public.review_summary(p_consultation_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  perform private.set_summary_status(p_consultation_id, 'draft', 'reviewed');
end $$;

-- «Отправить клиенту» — only a reviewed summary.
create function public.send_summary(p_consultation_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  perform private.set_summary_status(p_consultation_id, 'reviewed', 'sent');
end $$;

alter table public.consultation_summaries enable row level security;
revoke all on public.consultation_summaries from anon, authenticated, service_role;
grant select on public.consultation_summaries to authenticated, service_role;
grant update (summary, steps, document, translation) on public.consultation_summaries to authenticated;
grant insert (consultation_id, summary, steps, document, translation, by_ai, ai_job_id) on public.consultation_summaries to service_role;
grant update (summary, steps, document, translation, ai_job_id) on public.consultation_summaries to service_role;
create policy lawyer_read on public.consultation_summaries for select to authenticated using (private.is_lawyer());
create policy lawyer_edit on public.consultation_summaries for update to authenticated
  using (private.is_lawyer() and status <> 'sent') with check (private.is_lawyer());

revoke all on function private.summary_edit_guard(), private.set_summary_status(uuid, text, text),
  public.review_summary(uuid), public.send_summary(uuid) from public, anon, authenticated, service_role;
grant execute on function public.review_summary(uuid), public.send_summary(uuid) to authenticated;
