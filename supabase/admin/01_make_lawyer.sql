-- Сделать пользователя юристом.
-- 1. Supabase → Authentication → Users → Add user: почта и пароль юриста.
-- 2. Ниже замените ПОЧТА@ЮРИСТА на эту почту (в кавычках оставьте как есть) и нажмите Run.
-- 3. Внизу должно быть: «lawyer_set: 1». 0 — такой почты нет в Authentication → Users.
-- Код из Google Authenticator юрист включит сам в кабинете (Настройки → Безопасность).

with updated as (
  update auth.users
  set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "lawyer"}'::jsonb
  where lower(email) = lower('ПОЧТА@ЮРИСТА')
  returning id
)
select count(*) as lawyer_set from updated;
