-- 001600 · Documents the client uploads before the consultation (private storage «client-documents»)
-- and the «what to prepare» checklist with ticks.

create table public.client_documents (
  id uuid primary key default gen_random_uuid(),
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) <= 200),
  size_bytes int not null check (size_bytes > 0),
  mime_type text not null,
  uploaded_at timestamptz not null default now()
);
create index client_documents_consultation on public.client_documents (consultation_id);

create table public.prep_checklist (
  id bigint generated always as identity primary key,
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  item text not null check (char_length(item) <= 300),
  done boolean not null default false,
  by_ai boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index prep_checklist_consultation on public.prep_checklist (consultation_id, position);

alter table public.client_documents enable row level security;
alter table public.prep_checklist enable row level security;
revoke all on public.client_documents, public.prep_checklist from anon, authenticated, service_role;
grant select on public.client_documents to authenticated;
grant select, insert, update, delete on public.prep_checklist to authenticated;
grant select, insert, delete on public.client_documents to service_role;
grant select, insert, update on public.prep_checklist to service_role;
create policy lawyer_read on public.client_documents for select to authenticated using (private.is_lawyer());
create policy lawyer_all on public.prep_checklist for all to authenticated
  using (private.is_lawyer()) with check (private.is_lawyer());

insert into storage.buckets (id, name, public) values ('client-documents', 'client-documents', false)
on conflict (id) do update set public = false;
create policy client_documents_lawyer_read on storage.objects for select to authenticated
  using (bucket_id = 'client-documents' and private.is_lawyer());
