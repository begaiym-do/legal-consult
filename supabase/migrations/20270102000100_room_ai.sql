-- Stage 8b: AI in the room (approved sketch 2027-01-01). live-captions translates phrases into Kyrgyz only if the
-- client chose «Кыргызча»; live-notes marks dates, sums and agreements in a phrase and keeps facts.
-- Written by the server (service task) after the lawyer's page sent a phrase; read by the lawyer (RLS) and,
-- for the client's own consultation, by the server.

-- What the client wants under the subtitles: none (Russian only) or ky (AI translation into Kyrgyz)
alter table public.consultations
  add column caption_lang text not null default 'none' check (caption_lang in ('none', 'ky'));

-- Marks of live-notes: [{ "kind": "date" | "amount" | "agreed", "text": "28 ноября" }]; tags keep the kinds
alter table public.transcript_segments
  add column marks jsonb not null default '[]'::jsonb check (jsonb_typeof(marks) = 'array');

grant update (translation, tags, marks) on public.transcript_segments to service_role;
grant select on public.consultations to service_role;

-- The client chooses the subtitle language of their own consultation (server, secret key, client id from the session)
create function public.set_caption_lang(p_id uuid, p_client_id uuid, p_lang text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if p_lang not in ('none', 'ky') then perform private.fail('BAD_INPUT'); end if;
  update public.consultations set caption_lang = p_lang
  where id = p_id and client_id = p_client_id and status in ('scheduled', 'waiting', 'live');
  if not found then perform private.fail('NOT_FOUND'); end if;
  return p_lang;
end $$;

revoke all on function public.set_caption_lang(uuid, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.set_caption_lang(uuid, uuid, text) to service_role;
