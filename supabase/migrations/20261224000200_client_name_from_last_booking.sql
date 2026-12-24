-- 2026-12-24 · Owner's decision (stage 5): the client's name is taken from the latest booking
-- (or the latest consultation the lawyer creates). The client is still found by WhatsApp.
create or replace function private.upsert_client(p_name text, p_whatsapp text) returns uuid
language plpgsql set search_path = '' as $$
declare v uuid;
begin
  select id into v from public.clients where whatsapp = p_whatsapp;
  if v is null then
    insert into public.clients (name, whatsapp) values (trim(p_name), p_whatsapp) returning id into v;
  elsif coalesce(trim(p_name), '') <> '' then
    update public.clients set name = trim(p_name) where id = v and name is distinct from trim(p_name);
  end if;
  return v;
end $$;

revoke all on function private.upsert_client(text, text) from public, anon, authenticated, service_role;
