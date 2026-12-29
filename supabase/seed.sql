-- Test data from the mockup. ONLY for the test project — never on the real one.
-- Requisites are made up. Demo room codes: 1593 (Элина К.), 4827 (Бакыт Т.).
-- Test client account: aigul@example.com, password Primer-2026 (Айгуль С., e-mail confirmed).

select public.init_lawyer_settings('{
  "videoProvider": "daily", "backupProvider": "whereby", "defaultChannel": "video",
  "suggestAudio": true, "suggestAudioAfterSeconds": 30, "offerWhatsapp": true,
  "slotMinutes": 60, "breakMinutes": 30, "minHoursBefore": 3, "daysAhead": 14,
  "retentionTranscriptDays": 30, "retentionAiLogDays": 365
}'::jsonb);

update public.schedule_weekdays set is_open = weekday between 1 and 5;
insert into public.schedule_hours (weekday, starts, ends)
select d, h.s::time, h.e::time from generate_series(1, 5) d, (values ('10:00', '13:00'), ('14:00', '18:00')) h(s, e);
insert into public.schedule_days_off (starts, ends, title) values
  ('2026-12-31', '2027-01-03', 'Новогодние праздники'),
  ('2027-03-08', '2027-03-08', 'Праздничный день');

-- Requisites from the mockup (CabinetSettingsPayment): made up, the cabinet warns until they are replaced.
insert into public.payment_details (recipient_name, show_bank, bank_name, account_number, bik, inn, show_phone,
  purpose_template, client_note, is_example)
values ('Токтакунов Нурбек', true, 'Пример Банк', '1234567890123456', '123456', '12345678901234', false,
        'Оплата консультации, код [код платежа]', 'Вымышленные реквизиты для проверки сайта.', true);

insert into public.clients (id, name, whatsapp) values
  ('00000000-0000-4000-8000-000000000001', 'Айгуль С.', '+996555000001'),
  ('00000000-0000-4000-8000-000000000002', 'Элина К.', '+996555000002'),
  ('00000000-0000-4000-8000-000000000003', 'Бакыт Т.', '+996555000003'),
  ('00000000-0000-4000-8000-000000000004', 'Тимур А.', '+996555000004');

insert into public.client_accounts (client_id, email, password_hash, email_verified_at) values
  ('00000000-0000-4000-8000-000000000001', 'aigul@example.com',
   'scrypt$15$8$1$uPxZFJSk3n5ODMQWfBT6rg==$zvPoq/SawxBLSvKO2fLN9a+FBy4vZer/yrcOTpjDG81FFo8tj3btcsqm5I6AnyYkIjo7et+1pZyWO2tSZkJz8w==',
   now());

-- Past consultations (absolute dates from the mockup) and upcoming ones (relative to today, Bishkek time).
insert into public.consultations (id, client_id, starts_at, duration_minutes, blocked_until, topic, problem, booked_by,
  agreement_version, status, room_slug, room_code_hash, current_channel, started_at, ended_at, billed_minutes,
  price_per_minute, amount)
values
  ('10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000004',
   '2026-10-20 16:00 Asia/Bishkek', 60, '2026-10-20 17:30 Asia/Bishkek', 'Раздел имущества', null, 'lawyer',
   null, 'ended', 'demotimur01', private.hash_code('0000'), 'video',
   '2026-10-20 16:00 Asia/Bishkek', '2026-10-20 16:52 Asia/Bishkek', 52, 100, 5200),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001',
   '2026-12-07 15:00 Asia/Bishkek', 60, '2026-12-07 16:30 Asia/Bishkek', 'Отказ в выдаче справки',
   'Мне отказали в выдаче справки о составе семьи без объяснения причин.', 'client',
   1, 'ended', 'demoaigul01', private.hash_code('0000'), 'video',
   '2026-12-07 15:00 Asia/Bishkek', '2026-12-07 15:47 Asia/Bishkek', 47, 100, 4700);

insert into public.consultations (id, client_id, starts_at, duration_minutes, blocked_until, topic, problem, booked_by,
  agreement_version, room_slug, room_code_hash, price_per_minute)
select v.id::uuid, v.client::uuid, day + v.at, 60, day + v.at + interval '90 minutes', v.topic, v.problem, 'client', 1,
       v.slug, private.hash_code(v.code), 100
from (select (date_trunc('day', now() at time zone 'Asia/Bishkek') + interval '1 day') at time zone 'Asia/Bishkek' as day) t,
     (values
       ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', interval '16 hours',
        'Маалымкат берүүдөн баш тартуу', 'Не выдают справку в районной администрации.', 'demoelina01', '1593'),
       ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003', interval '35 hours',
        'Невыплата зарплаты', 'Работодатель не выплатил зарплату за два месяца.', 'demobakyt01', '4827')
     ) v(id, client, at, topic, problem, slug, code);

insert into public.payments (consultation_id, client_id, amount, payment_code, requisites, status, decided_at)
select c.id, c.client_id, c.amount, v.code, (select to_jsonb(d) - 'id' - 'updated_at' - 'updated_by' from public.payment_details d),
       v.status::public.payment_status, case when v.status = 'confirmed' then c.ended_at + interval '1 day' end
from public.consultations c
join (values ('10000000-0000-4000-8000-000000000004', '410577', 'confirmed'),
             ('10000000-0000-4000-8000-000000000001', '583214', 'unpaid')) v(id, code, status) on c.id = v.id::uuid;

insert into public.connection_events (consultation_id, at, from_channel, to_channel, reason, actor)
select id, started_at, null, 'video', 'start', 'lawyer' from public.consultations where status = 'ended';
