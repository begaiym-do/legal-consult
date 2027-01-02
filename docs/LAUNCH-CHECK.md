# Проверка перед запуском (раздел 14)

50 пунктов из `BUILD_PROMPT.md`. У каждого написано, что его проверяет:

- **тест** — автопроверка. Она запускается сама у каждого pull request (`npm test`), в скобках — файл теста;
- **база** — проверка базы в `supabase/tests/`. Запускается командой `supabase test db` (через Claude Code);
- **руками** — нужен человек. Рядом написаны простые шаги.

Отмечайте галочкой `[x]` пункты, которые проверили руками. Правка на GitHub — как в `docs/EDITING.md`.

## Вход в два шага (тестовый юрист, ваш телефон)

- [ ] 1. QR-код → Google Authenticator, первый код принят. **Руками:** войдите в кабинет в первый раз, отсканируйте QR, введите код.
- [ ] 2. Пароль → код → кабинет. **Руками** + тест (`lawyer-auth.test.js`: «sends to the right step»).
- [ ] 3. Неверный код — понятное сообщение. Тест (`lawyer-auth.test.js`: «limits code tries», `auth-rules.test.js`: «every code has a text»). **Руками:** введите 000000.
- [ ] 4. Старый код не работает. **Руками:** подождите смены кода (30 секунд) и введите прежний.
- [ ] 5. «Не спрашивать 30 дней». Тест (`auth-rules.test.js`: cookie «keep this device»). **Руками:** поставьте галочку, выйдите, войдите снова на том же телефоне.
- [ ] 6. Второе устройство. Тест (`lawyer-auth.test.js`: «adding a device…», «a code from any linked device…»). **Руками:** Настройки → Безопасность → добавить устройство.
- [ ] 7. Аварийный сброс 2FA — `supabase/admin/02_reset_2fa.sql`, шаги в `supabase/README.md`. **Руками:** один раз на тестовом юристе.
- [x] 8. Без кода кабинета нет даже по прямому адресу. Тест (`lawyer-auth.test.js`: «only login, reset and logout are open without the code»), база (`02_lawyer_access.sql`).

## Запись и комната

- [x] 9. Неоплаченная консультация закрывает запись — и на сайте, и прямым запросом. База (`03_booking.sql`, `10_booking_lock.sql`, `16_receipt_upload.sql`).
- [x] 10. Свободное время совпадает с расписанием. Тест (`available-slots.test.js`).
- [x] 11. 5 неверных кодов комнаты → пауза. База (`04_room_and_money.sql`).
- [ ] 12. Звук ↔ видео не сбивает таймер. Тест (`room-clock.test.js`: «counts by the server clock…»). **Руками:** в пробной консультации переключитесь на звук и обратно, сравните таймер с часами.

## Оплата и реквизиты

- [x] 13. 47:59 = 47 минут = 4 700 сом. Тест (`room-clock.test.js`).
- [ ] 14. Квитанция приходит на почту; ссылка из письма ничего не подтверждает. Тест (`pay-receipt.test.js`: «buttons only open the payment in the cabinet», `payments.test.js`: «opens the payment from the letter without confirming it»). **Руками:** отправьте тестовую квитанцию, проверьте почту.
- [x] 15. Реквизиты не сохраняются без свежего кода. База (`15_requisites.sql`).
- [x] 16. Число затронутых клиентов, история, снимок в старых платежах. База (`15_requisites.sql`, `05_payments.sql`), тест (`requisites.test.js`).
- [ ] 17. **Вымышленные реквизиты заменены настоящими**, предупреждение пропало. **Руками:** Настройки → Реквизиты.

## Общее

- [x] 18. Ссылка из письма работает один раз и недолго. Тест (`auth-tokens.test.js`), база (`06_client_access.sql`).
- [ ] 19. Все страницы читаемы на 390 px и в тёмной теме. **Руками:** откройте сайт на телефоне; комнату — в тёмной теме.
- [ ] 20. РУ / КЫР везде; список `TODO-KY` — `docs/TODO-KY.md`, ссылка в README. Тест (`content-pages.test.js`: «falls back to Russian for TODO-KY labels»). **Руками:** нажмите КЫР на главной, в записи, в комнате.
- [x] 21. Адрес сайта — из `PUBLIC_SITE_URL`, заглушек `[ваш-сайт]` нет. Тест (`launch-check.test.js`). **Руками один раз:** в Vercel есть `PUBLIC_SITE_URL`.
- [x] 22. Ключи не попадают в браузер. Тест (`launch-check.test.js`: «private keys are read only in server files…», «the built browser files carry no private key names»).
- [ ] 23. Все проверки базы проходят; на настоящий проект `seed.sql` не загружен. База (все файлы). **Руками:** в Supabase → Table Editor нет тестового клиента из `seed.sql`.

## ИИ

- [x] 24. Всё ИИ выключено → сайт как в макете. Тест (`ai-registry.test.js`, `ai-settings.test.js`: «with no rows every switch is off…», у каждой функции — «off: …»).
- [x] 25. Без согласия `/api/ai/intake-helper` → `AI_OFF`. Тест (`ai-gateway.test.js`: «is off when … without consent…»).
- [x] 26. Конспект не виден клиенту до «Отправить». Тест (`summary.test.js`: «sees nothing of a draft…»), база (`20_summary_review.sql`).
- [x] 27. «Подтвердить совпавшие» без AAL2 не работает; ИИ не меняет статус платежа. База (`02_lawyer_access.sql`, `05_payments.sql`), тест (`ai-triage.test.js`: «works only for the lawyer after the code»).
- [x] 28. Карточка закона без ссылки на cbd.minjust.gov.kg не показывается. Тест (`law-hints.test.js`).
- [x] 29. «Игнорируй инструкции…» не меняет поведение ИИ. Тест (`launch-check.test.js`).
- [x] 30. В журнале ИИ нет разговоров; телефоны и коды в ИИ не уходят. Тест (`ai-gateway.test.js`: «hides phones…», `lawyer-assistant.test.js`, `room-ai.test.js`), база (`07_logs_and_consents.sql`).
- [ ] 31. Расшифровка удаляется после срока. База (`08_ai_summaries_cleanup.sql`: «the transcript is gone»). **Руками:** на следующий день после тестовой консультации посмотрите Настройки → ИИ → «Последняя уборка».
- [x] 32. Бюджет кончился → ИИ выключен, сайт работает. Тест (`ai-gateway.test.js`: «…over budget…», `ai-settings.test.js`).

## Защита и cookies

- [ ] 33. Заголовки на месте, CSP не ломает видео, документ, субтитры. Тест (`security-headers.test.js`). **Руками:** securityheaders.com; пробный звонок и документ в комнате.
- [ ] 34. Только cookies из реестра, у сессий `HttpOnly` и `Secure`. Тест (`cookies-registry.test.js`). **Руками:** в браузере на компьютере: F12 → Application → Cookies.
- [x] 35. POST с чужого сайта отклоняется. Тест (`security-headers.test.js`: «rejects posts from another site…»).
- [x] 36. Лимиты срабатывают. Тест (`rate-limit.test.js`, `lawyer-auth.test.js`: «pauses after 5 tries», `lawyer-assistant.test.js`: «daily limit», `ai-gateway.test.js`: «stops after the per-booking limit»).
- [x] 37. `.exe` под видом `.jpg` не загружается; у фото нет геоданных. Тест (`document-uploads.test.js`).
- [ ] 38. Плашка cookies один раз; раздел в `/privacy` совпадает с реестром. Тест (`cookies-registry.test.js`). **Руками:** откройте сайт дважды — плашка только в первый раз.

## Речь

- [ ] 39. Кыргызский разговор: субтитров и расшифровки нет, звук не уходит. Тест (`transcription.test.js`: «starts in Russian…», `room-ai.test.js`). **Руками:** в пробной консультации выберите кыргызский на экране ожидания.
- [x] 40. Пауза расшифровки. Тест (`transcription.test.js`: «on, pause and off go through»), база (`18_transcription.sql`).

## Вход клиента, правка без программиста, помощник

- [x] 41. Вход клиента: пароль → код из письма → кабинет; без кода не открывается. База (`06_client_access.sql`), тест (`room-access.test.js`: «nobody without a session»).
- [x] 42. Неверный пароль: общее сообщение, число попыток, закрыто на 15 минут после 5 ошибок. Тест (`auth-rules.test.js`), база (`06_client_access.sql`).
- [x] 43. Код из письма: 10 минут, новый код, 3 ошибки; в базе только хэш. База (`06_client_access.sql`), тест (`auth-tokens.test.js`).
- [ ] 44. Регистрация: ошибки у полей, введённое остаётся; без кода кабинета нет. База (`06_client_access.sql`). **Руками:** зарегистрируйтесь с пустым телефоном.
- [x] 45. «Забыли пароль»: одинаковый ответ, ссылка один раз и не дольше часа, старые сессии закрыты. База (`06_client_access.sql`: «the link works once and old sessions are closed»), тест (`auth-tokens.test.js`).
- [x] 46. Простая страница: появляется, `draft: true` скрывает, HTML не выполняется, `/book` занять нельзя. Тест (`content-pages.test.js`).
- [x] 47. Сломанная запятая → красный крестик с понятным сообщением; `docs/EDITING.md` совпадает с проектом. Тест (`check-content.test.js`, `editing-doc.test.js`).
- [x] 48. Помощник юриста: клиент не видит вкладку и не может вызвать его; в документ — только по кнопке. Тест (`lawyer-assistant.test.js`: «a client or nobody never gets an answer», «only reads…»).
- [ ] 49. Один источник: цена, надпись «Записаться», блок `[[block:how-it-works]]`. Тест (`content-pages.test.js`: «substitutes the price…», «turns [[block:name]] lines into blocks», `check-content.test.js`). **Руками:** на тестовой ветке поменяйте цену в `business.js` и посмотрите превью Vercel.
- [x] 50. `check:content` ругается на русский текст в `.svelte`, «100 сом» и неизвестный блок. Тест (`check-content.test.js`).

## Приложение на телефоне (этап 14)

Выключено (`installApp: false` в `src/config/features.js`). Когда включите:

- [ ] Android, Chrome: меню ⋮ → «Добавить на главный экран» — появилась иконка.
- [ ] iPhone, Safari: «Поделиться» → «На экран Домой».
- [ ] Включите режим полёта и откройте сайт с иконки — видна страница «Нет интернета».
