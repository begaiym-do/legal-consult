-- 000200 · Owner's decision (stage 5): a sent receipt does not open booking.
-- Booking stays closed until the lawyer confirms the payment (spec 3.1.5, 3.4.10, BookLocked).
create or replace function private.booking_locked(p_client uuid) returns boolean
language sql stable as $$
  select exists (select 1 from public.payments p where p.client_id = p_client and p.status in ('unpaid', 'pending', 'rejected'))
$$;

revoke all on function private.booking_locked(uuid) from public, anon, authenticated, service_role;
