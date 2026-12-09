-- Аварийный сброс входа в два шага (если юрист потерял телефон и запасное устройство).
-- После сброса юрист входит по почте и паролю и сразу заново привязывает Google Authenticator.
-- 1. Замените ПОЧТА@ЮРИСТА на почту юриста и нажмите Run.
-- 2. Внизу должно быть: «factors_removed: 1» или больше. 0 — у этой почты нет привязанных устройств.
-- Делайте это только сами, по просьбе самого юриста: кто сбросил код, тот может войти с одним паролем.

with removed as (
  delete from auth.mfa_factors
  where user_id = (select id from auth.users where lower(email) = lower('ПОЧТА@ЮРИСТА'))
  returning id
)
select count(*) as factors_removed from removed;
