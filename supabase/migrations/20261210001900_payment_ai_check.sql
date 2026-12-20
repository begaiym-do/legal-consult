-- 001900 · AI receipt check: what the AI read on the receipt and what matched. Only a hint for the lawyer:
-- it never changes the payment status. «Подтвердить совпавшие» confirms several payments at once.

alter table public.payments
  add column ai_check jsonb,
  add column ai_checked_at timestamptz;
grant update (ai_check, ai_checked_at) on public.payments to service_role;

-- Confirms each payment like confirm_payment; skips those that are not pending. Returns how many were confirmed.
create function public.confirm_payments(p_ids uuid[]) returns int
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  perform private.require_lawyer();
  update public.payments set status = 'confirmed', decided_at = now(), decided_by = auth.uid()
  where id = any (p_ids) and status = 'pending';
  get diagnostics v_count = row_count;
  return v_count;
end $$;

revoke all on function public.confirm_payments(uuid[]) from public, anon, authenticated, service_role;
grant execute on function public.confirm_payments(uuid[]) to authenticated;
