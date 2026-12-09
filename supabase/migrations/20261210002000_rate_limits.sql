-- 002000 · Request limits (protection against guessing passwords and codes, spam bookings).
-- Limits themselves live in src/config/security.js; the server passes them in.

create table public.rate_limits (
  key text not null check (char_length(key) <= 200),
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (key, window_start)
);

-- Counts one hit for key in a fixed window. {"allowed": true|false, "remaining", "resetAt"}.
create function public.hit_rate_limit(p_key text, p_max int, p_window_seconds int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_start timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits int;
begin
  insert into public.rate_limits (key, window_start, hits) values (p_key, v_start, 1)
  on conflict (key, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into v_hits;
  return jsonb_build_object('allowed', v_hits <= p_max, 'remaining', greatest(p_max - v_hits, 0),
    'resetAt', v_start + make_interval(secs => p_window_seconds));
end $$;

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated, service_role;
revoke all on function public.hit_rate_limit(text, int, int) from public, anon, authenticated, service_role;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;
