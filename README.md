# Правовая защита — консультации Н. Токтакунова

Сайт платных онлайн-консультаций юриста. Задание — `BUILD_PROMPT.md`, правила — `CLAUDE.md`, макет — `design/`, правка без программиста — `docs/EDITING.md`.

SvelteKit 3 (JavaScript, Svelte 5) · Supabase · Vercel · Claude API (только на сервере).

## Прогресс

| Этап | Что | Статус |
|---|---|---|
| 0 | Каркас, защита и правка без программиста | ✅ принят (PR #5) |
| 1 | Внешний вид | ✅ готов, ждёт проверки (PR #6) |
| 2 | База | ✅ готов, ждёт проверки (ветка `stage-2-database`) |
| 3 | Главная и вход | — |
| 4 | Кабинет: консультации | — |
| 5 | Расписание и запись + ИИ при записи | — |
| 6 | Комната и связь | — |
| 7 | Выбор сервиса распознавания речи | — |
| 8 | ИИ в комнате | — |
| 9 | Итоги консультации | — |
| 10 | Реквизиты и оплата + проверка чеков | — |
| 11 | Личный кабинет клиента | — |
| 12 | Помощник юриста | — |
| 13 | Настройки → ИИ и уборка данных | — |
| 14 | Кыргызский язык, PWA, финальная проверка | — |

## Решения владельца

| Когда | Решение |
|---|---|
| этап 1 | Сайт клиента всегда светлый и не зависит от темы телефона. Тёмная тема остаётся только в комнате консультации (как в макете `MainDark`). |
| этап 1 | Фиолетовый цвет ИИ — один набор (`--ai-…` в `tokens.css`). Тёмные цвета, которых нет в макете, подобраны и помечены «нет в макете». |
| этап 2 | Пароль клиента хранится в своей таблице как отпечаток scrypt (встроен в Node.js), без Supabase Auth и без Argon2. |
| этап 2 | Одноразовой ссылки для входа от юриста нет. Кнопка «Ссылка в личный кабинет» (`CabinetMain`, `CabinetLoginLink`) заменяется на «Отправить ссылку на вход / регистрацию» (этап 4). |

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | сайт на компьютере разработчика |
| `npm run build` | собрать сайт (так же делает Vercel) |
| `npm test` | все тесты |
| `npm run check:content` | проверка текстов, страниц и настроек (как в pull request) |
| `node scripts/check-content.js --todo-ky` | список того, что ещё не переведено на кыргызский |
| `npm run db:bundle` | собрать `supabase/all_migrations.sql` из миграций |
| `npm run db:check` | миграции, тестовые данные и проверки базы на локальном PostgreSQL 16 с pgTAP |
| `npm run db:ping` | проверить, что сайт достаёт до базы (нужны ключи Supabase в среде) |

## Структура

Раздел 7 задания. Коротко:

- `src/config/` — настройки: `business.js` (цена, сроки), `site.js` (название, контакты, меню), `features.js` (выключатели), `cookies.js` (реестр cookies), `security.js` (CSP, лимиты), `ai.js` (модели).
- `src/env.js` — список всех ключей окружения (значения — только в Vercel и облачной среде).
- `src/hooks.server.js` — каждый запрос: заголовки → Origin → лимит → сессия → язык.
- `src/lib/i18n/` — надписи (`common.ru.json`, `common.ky.json`) и `t()` с подстановками `{price}`, `{site.*}`.
- `src/lib/components/` — `ui/`, `shared/`, `layout/`, `blocks/` (общие блоки для `[[block:…]]`).
- `src/lib/features/` — обычные функции; `src/lib/ai-features/` — ИИ-функции (паспорт, промпт, схема), `_template/` — образец.
- `src/lib/slots/` — розетки для ИИ-функций; `src/lib/server/` — всё серверное (защита, ИИ, база, письма).
- `content/` — простые страницы, тексты блоков, юридические тексты, шаблоны документов.
- `scripts/check-content.js` — автопроверка; `.github/workflows/check.yml` — запуск на каждый pull request.

## Где искать баг

| Что сломалось | Куда смотреть |
|---|---|
| Неправильная сумма | `logic/pricing.js`, функция `end_consultation` (миграция …000800) |
| Клиент записался без оплаты | `logic/booking-rules.js`, функция `book_consultation` (миграция …000700) |
| Непонятное сообщение об ошибке | `server/db/errors.js`, таблица кодов в `supabase/README.md` |
| Юрист не видит данные кабинета | роль `lawyer` в `app_metadata`, вход с кодом (`aal2`), миграция …001100 |
| Не то свободное время на записи | `logic/available-slots.js`, `server/db/schedule.js` |
| Сбились минуты после смены связи | `logic/session-timer.js` |
| Не переключается видео | `server/video/choose-provider.js` |
| Клиент не видит, что связь переключили | `realtime/room-channel.js` |
| Не те реквизиты у клиента | `server/db/payment-details.js`, `components/shared/RequisitesCard.svelte` |
| Не приходит письмо | `server/email.js` |
| Не принимает код из Google Authenticator | `server/auth/two-factor.js`, `server/auth/step-up.js` |
| ИИ не отвечает / «Помощник недоступен» | Настройки → ИИ, `server/ai/gateway.js`, `ai_usage_log` |
| ИИ ответил странно | `prompts/vN.ru.md` и `schema.js` нужной функции |
| Конспект не пришёл клиенту | `ai_jobs` (статус задачи), `consultation_summaries` (проверено? отправлено?) |
| Нет субтитров | язык разговора (субтитры только для русского), пауза расшифровки, согласие в `consents`, `server/speech/`, `config/security.js` (CSP) |
| Браузер блокирует видео, документ или субтитры | `config/security.js` (CSP) |
| «Слишком много запросов» | `config/security.js` (лимиты), `rate_limits` |
| Лишний cookie | `config/cookies.js` |
| Файл не загружается | `server/security/upload-check.js`, `server/images.js` |
| Не тот цвет или шрифт | `styles/tokens.css` |
| Опечатка в тексте | `i18n/*.json` нужной функции (поиск по тексту на GitHub) |
| Не приходит код входа или регистрации | `server/auth/email-code.js`, `server/email.js`, лимиты в `config/security.js` |
| Клиент не может войти, хотя пароль верный | пауза после 5 ошибок (`rate_limits`), `server/auth/client-password.js` |
| Простая страница не появилась | шапка файла в `content/pages/`, `draft`, `npm run check:content`, `routes/(site)/[page]/` |
| «permission denied for table …» / сайт не видит таблицу | в миграции нет `grant` для нужной роли (6.1) |
| Поменяли цену или контакт, а где-то осталось старое | текст написан цифрами мимо подстановки — `npm run check:content` покажет где (5.6) |
| Красный крестик у pull request с правкой текста | «Details» у проверки `check`: файл и строка с ошибкой |
| Помощник юриста не отвечает | Настройки → ИИ (`lawyer-assistant`), `server/ai/gateway.js` |
| Ключ окружения «не виден» сайту | он должен быть в `src/env.js` и в настройках Vercel |

## TODO-KY — ещё нет кыргызского текста

На сайте вместо них показан русский. Список обновляется командой `node scripts/check-content.js --todo-ky`.

- надпись home.title
- надпись home.lead
- надпись nav.how
- надпись nav.login
- надпись nav.main
- надпись legal.agreement
- надпись legal.privacy
- надпись legal.draft
- надпись legal.documents
- надпись cta.book
- надпись cookies.notice.text
- надпись cookies.notice.more
- надпись cookies.notice.ok
- надпись cookies.notice.choiceText
- надпись cookies.notice.accept
- надпись cookies.notice.decline
- надпись cookies.table.name
- надпись cookies.table.purpose
- надпись cookies.table.duration
- надпись cookies.table.category
- надпись cookies.category.necessary
- надпись cookies.category.analytics
- надпись pages.kyMissing
- надпись ai.unavailable
- надпись error.notFound
- надпись error.generic
- надпись error.toHome
- надпись ui.close
- надпись ui.cancel
- надпись ui.copied
- надпись ui.password.show
- надпись ui.password.hide
- надпись ui.code.digit
- надпись ui.upload.drop
- надпись ui.upload.choose
- надпись ui.upload.remove
- надпись ai.label.prepared
- надпись ai.label.review
- надпись ai.label.translated
- надпись ai.label.receipt
- надпись ai.label.summary
- надпись requisites.title
- надпись requisites.recipient
- надпись requisites.bankAccount
- надпись requisites.phone
- надпись requisites.code
- надпись requisites.codeHint
- надпись stepUp.title
- надпись stepUp.text
- надпись stepUp.label
- надпись stepUp.confirm
- надпись how.title
- надпись how.step1.title
- надпись how.step1.text
- надпись how.step2.title
- надпись how.step2.text
- надпись how.step3.title
- надпись how.step3.text
- надпись price.line
- надпись roomCode.hint
- надпись contacts.title
- надпись contacts.whatsapp
- надпись contacts.email
- страница /about
- ошибки базы `db.error.*` (36 надписей)
- примеры витрины `/dev/components` (78 надписей `showcase.*`) — переводить не обязательно, их видят только разработчики
