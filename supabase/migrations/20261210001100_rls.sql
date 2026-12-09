-- 001100 · Access rules (RLS). RLS was switched on in every table migration; here are the policies.
-- Visitors (anon): no policies — nothing. Clients never get a database token: the server works for them
-- with the secret key (service_role skips RLS) and always filters by client_id from the session.
-- Lawyer (authenticated): everything only after the Google Authenticator code (aal2) — private.is_lawyer().
-- Which columns the lawyer may change is limited by grants in the table migrations.

create policy lawyer_read on public.lawyer_settings for select to authenticated using (private.is_lawyer());
create policy lawyer_write on public.lawyer_settings for update to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());

create policy lawyer_all on public.schedule_weekdays for all to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());
create policy lawyer_all on public.schedule_hours for all to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());
create policy lawyer_all on public.schedule_days_off for all to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());

-- Requisites: read after the code; save only with a code entered not more than 5 minutes ago.
create policy lawyer_read on public.payment_details for select to authenticated using (private.is_lawyer());
create policy lawyer_insert_fresh_code on public.payment_details for insert to authenticated
  with check (private.is_lawyer() and private.totp_fresh(300));
create policy lawyer_update_fresh_code on public.payment_details for update to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer() and private.totp_fresh(300));
create policy lawyer_read on public.payment_details_history for select to authenticated using (private.is_lawyer());

create policy lawyer_read on public.clients for select to authenticated using (private.is_lawyer());
create policy lawyer_write on public.clients for update to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());
create policy lawyer_read on public.consultations for select to authenticated using (private.is_lawyer());
create policy lawyer_write on public.consultations for update to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());
create policy lawyer_read on public.consultation_laws for select to authenticated using (private.is_lawyer());
create policy lawyer_insert on public.consultation_laws for insert to authenticated with check (private.is_lawyer());
create policy lawyer_delete on public.consultation_laws for delete to authenticated using (private.is_lawyer());
create policy lawyer_read on public.connection_events for select to authenticated using (private.is_lawyer());

create policy lawyer_read on public.payments for select to authenticated using (private.is_lawyer());

create policy lawyer_read on public.client_accounts for select to authenticated using (private.is_lawyer());
create policy lawyer_read on public.ai_usage_log for select to authenticated using (private.is_lawyer());
-- email_codes, password_resets, client_sessions, room_code_attempts: no policies — server only.
