-- 002100 · Daily cleanup by the retention periods (spec 4.8). Called by /api/cron/cleanup (Vercel Cron).
-- Periods: lawyer_settings (Settings → AI). Files in storage are deleted by the server through the storage API:
-- this function returns their paths, then the server calls forget_files() for the ones it deleted.
-- Technical leftovers (expired codes, sessions, attempts, request counters) are removed after 1–30 days.

create function public.run_retention_cleanup() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  s public.lawyer_settings;
  v_transcripts int := 0;
  v_ai_log int := 0;
  v_technical int := 0;
  v_n int;
  v_receipts text[];
  v_documents text[];
begin
  select * into s from public.lawyer_settings;
  if not found then return jsonb_build_object('skipped', 'SETTINGS_MISSING'); end if;

  delete from public.transcript_segments t using public.consultation_summaries m
  where m.consultation_id = t.consultation_id and m.status = 'sent'
    and m.sent_at < now() - make_interval(days => s.retention_transcript_days);
  get diagnostics v_transcripts = row_count;
  delete from public.consultation_facts f using public.consultation_summaries m
  where m.consultation_id = f.consultation_id and m.status = 'sent'
    and m.sent_at < now() - make_interval(days => s.retention_transcript_days);

  delete from public.ai_usage_log where at < now() - make_interval(days => s.retention_ai_log_days);
  get diagnostics v_ai_log = row_count;

  delete from public.client_sessions where expires_at < now() - interval '1 day' or revoked_at < now() - interval '1 day';
  get diagnostics v_n = row_count; v_technical := v_technical + v_n;
  delete from public.email_codes where created_at < now() - interval '1 day';
  get diagnostics v_n = row_count; v_technical := v_technical + v_n;
  delete from public.password_resets where created_at < now() - interval '1 day';
  get diagnostics v_n = row_count; v_technical := v_technical + v_n;
  delete from public.room_code_attempts where at < now() - interval '30 days';
  get diagnostics v_n = row_count; v_technical := v_technical + v_n;
  delete from public.rate_limits where window_start < now() - interval '2 days';
  get diagnostics v_n = row_count; v_technical := v_technical + v_n;

  if s.retention_receipts_days is not null then
    select coalesce(array_agg(receipt_path), '{}') into v_receipts from public.payments
    where receipt_path is not null and status in ('confirmed', 'paid_no_receipt')
      and decided_at < now() - make_interval(days => s.retention_receipts_days);
  end if;
  if s.retention_documents_days is not null then
    select coalesce(array_agg(d.storage_path), '{}') into v_documents from public.client_documents d
    join public.consultations c on c.id = d.consultation_id
    where c.status in ('ended', 'cancelled')
      and coalesce(c.ended_at, c.cancelled_at) < now() - make_interval(days => s.retention_documents_days);
  end if;

  return jsonb_build_object('transcriptSegments', v_transcripts, 'aiLog', v_ai_log, 'technical', v_technical,
    'receiptFiles', coalesce(to_jsonb(v_receipts), '[]'), 'documentFiles', coalesce(to_jsonb(v_documents), '[]'));
end $$;

-- After the server deleted files from storage: forget them in the tables.
create function public.forget_files(p_receipts text[], p_documents text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.payments set receipt_path = null
  where receipt_path = any (p_receipts) and status in ('confirmed', 'paid_no_receipt');
  delete from public.client_documents where storage_path = any (p_documents);
end $$;

revoke all on function public.run_retention_cleanup(), public.forget_files(text[], text[]) from public, anon, authenticated, service_role;
grant execute on function public.run_retention_cleanup(), public.forget_files(text[], text[]) to service_role;
