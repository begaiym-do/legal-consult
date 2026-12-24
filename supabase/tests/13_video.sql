-- Stage 6b: backup way in the settings; video rooms are for the server only.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select col_not_null('public', 'lawyer_settings', 'backup_channel', 'every settings row has a backup way');
select throws_ok($$ update public.lawyer_settings set backup_channel = 'video' where id $$,
  '23514', null, 'the main video cannot be its own backup');

set local role service_role;
select lives_ok($$ insert into public.video_rooms (consultation_id, provider, room_name, room_url, expires_at)
  values ('10000000-0000-4000-8000-000000000002', 'daily', 'lc-room', 'https://x.daily.co/lc-room', now() + interval '2 hours') $$,
  'the server saves the room');
select throws_ok($$ insert into public.video_rooms (consultation_id, provider, room_name, room_url, expires_at)
  values ('10000000-0000-4000-8000-000000000002', 'zoom', 'r', 'https://zoom.us/r', now()) $$,
  '23514', null, 'only Daily and Whereby');
select throws_ok($$ insert into public.video_rooms (consultation_id, provider, room_name, room_url, expires_at)
  values ('10000000-0000-4000-8000-000000000002', 'daily', 'again', 'https://x.daily.co/again', now()) $$,
  '23505', null, 'one room per service and consultation');
select throws_ok($$ update public.video_rooms set room_url = 'https://evil' where consultation_id is not null $$,
  '42501', null, 'rooms are never edited');
reset role;

select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-9000-000000000001","aal":"aal2","app_metadata":{"role":"lawyer"}}', true);
set local role authenticated;
select throws_ok($$ select * from public.video_rooms $$, '42501', null, 'the browser cannot read room links');

select * from finish();
rollback;
