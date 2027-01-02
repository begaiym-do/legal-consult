-- Stage 9 · «Итоги консультации»: which document template the draft follows, the document's title,
-- «Написать самому» (the lawyer starts an empty summary without AI), steps are always a list.
-- The AI draft is written by the server (job); the lawyer edits, reviews and sends (001800).

alter table public.consultation_summaries
  add column template text check (template ~ '^[a-z0-9-]{1,40}$'),
  add column document_title text check (char_length(document_title) <= 200),
  add constraint consultation_summaries_steps_list check (jsonb_typeof(steps) = 'array');

grant update (template, document_title) on public.consultation_summaries to authenticated, service_role;
grant insert (template, document_title) on public.consultation_summaries to service_role;

-- «Написать самому»: an empty draft, only for an ended consultation, only once.
create function public.start_manual_summary(p_consultation_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_lawyer();
  if not exists (select 1 from public.consultations where id = p_consultation_id and status = 'ended') then
    perform private.fail('NOT_ENDED');
  end if;
  insert into public.consultation_summaries (consultation_id, by_ai)
  values (p_consultation_id, false)
  on conflict (consultation_id) do nothing;
end $$;

revoke all on function public.start_manual_summary(uuid) from public, anon, authenticated, service_role;
grant execute on function public.start_manual_summary(uuid) to authenticated;
