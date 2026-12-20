-- 001400 · Consents (spec 4.9): who agreed to what, which version of the text, when. Append-only.

create table public.consents (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients (id) on delete cascade,
  consultation_id uuid references public.consultations (id) on delete cascade,
  kind text not null check (kind in ('agreement', 'privacy', 'ai_text', 'transcript')),
  version int not null check (version > 0),
  accepted_at timestamptz not null default now()
);
create index consents_client on public.consents (client_id, kind);
create trigger consents_append_only before update or delete on public.consents
  for each row execute function private.forbid_change();

alter table public.consents enable row level security;
revoke all on public.consents from anon, authenticated, service_role;
grant select on public.consents to authenticated;
grant select, insert on public.consents to service_role;
create policy lawyer_read on public.consents for select to authenticated using (private.is_lawyer());
