# Правовая защита — консультации Н. Токтакунова

Сайт платных онлайн-консультаций юриста. Задание — `BUILD_PROMPT.md`, правила — `CLAUDE.md`, макет — `design/`, правка без программиста — `docs/EDITING.md`.

SvelteKit 3 (JavaScript, Svelte 5) · Supabase · Vercel · Claude API (только на сервере).

## Прогресс

| Этап | Что | Статус |
|---|---|---|
| 0 | Каркас, защита и правка без программиста | ✅ принят (PR #5) |
| 1 | Внешний вид | ✅ принят (PR #6) |
| 2 | База | ✅ принят (PR #7) |
| 3 | Главная и вход | ✅ принят (PR #8) |
| 4 | Кабинет: консультации | ✅ принят (PR #9) |
| 5 | Расписание и запись + ИИ при записи | 5а (расписание и запись без ИИ) — ветка `stage-5-booking`; 5б (ИИ при записи, «Что подготовить», документы, «Новые заявки») — ветка `stage-5b-ai-intake`. Обе ждут проверки. ИИ выключен, пока нет ключа Claude и бюджета |
| 6 | Комната и связь | Готово и объединено в `main`: комната (6а), видео Daily и Настройки → Связь (6б), перенос и отмена записи. Подсказка, если камера или микрофон недоступны, — ветка `stage-6d-camera-hint`, ждёт проверки |
| 7 | Выбор сервиса распознавания речи | ✅ 1 янв 2027: владелец выбрал встроенную расшифровку Daily без пробной страницы; запасной вариант — ElevenLabs |
| 8 | ИИ в комнате | 8а — расшифровка по желанию юриста (кнопка в комнате, согласие клиента, настройка; выключена по умолчанию). 8б — вкладки комнаты по наброску, перевод субтитров на кыргызский (`live-captions`), метки и «Факты из разговора» (`live-notes`); обе функции выключены, включаются в Настройки → ИИ (этап 13). 8в — поиск законов КР во вкладке «Законы» (`law-hints`): ИИ ищет только на cbd.minjust.gov.kg, каждая карточка со ссылкой, «В документ» добавляет ссылку клиенту; выключен |
| 9 | Итоги консультации | ИИ готовит конспект, шаги со сроками и черновик документа по шаблону (`consultation-summary`); юрист правит и отправляет — клиент до «Отправить» ничего не видит. У клиента — экран «Консультация завершена» с конспектом, «Скачать PDF», «Добавить сроки в календарь», документом и оплатой; по желанию — перевод на кыргызский (`summary-translation`). Если ИИ не ответил — «Повторить» или «Написать самому». Обе функции выключены, включаются в Настройки → ИИ (этап 13). Шаблоны документов — `content/templates/ru/`, пока заготовки: тексты пишет юрист |
| 10 | Реквизиты и оплата + проверка чеков | 10а и 10б готовы (реквизиты, страница оплаты, квитанция и письмо юристу). 10в (кабинет → «Платежи»: проверка и подтверждение, «Платёж не найден», «Не оплачены», напоминание в WhatsApp, отметка без квитанции) — ветка `stage-10c-payments`, ждёт проверки. 10г (проверка чеков ИИ) не делаем — решение владельца |
| 11 | Личный кабинет клиента | — |
| 12 | Помощник юриста | ИИ-помощник только для юриста (`lawyer-assistant`). В кабинете — кнопка «Помощник» и панель справа (на телефоне — во весь экран): отвечает по консультациям, заявкам, документам и неоплатам, даёт кнопки «Открыть консультацию / документ / «Платежи»», пишет черновик сообщения клиенту («Скопировать», «Открыть в WhatsApp»). В карточках ближайших консультаций — «Суть от ИИ» (только если клиент разрешил ИИ читать заявку). В комнате — вкладка «Помощник»: видит заявку, документы и разговор, пишет пункт для документа («Скопировать в документ»). Имена клиентов ИИ не видит (там «Клиент 1, 2…»), телефоны, почта, коды оплаты и реквизиты не передаются, переписка не хранится. Помощник только читает: ничего не отправляет и не меняет. Выключен, включается в Настройки → ИИ (этап 13) |
| 13 | Настройки → ИИ и уборка данных | Вкладка «ИИ» в Настройках: выключатель каждой функции (все выключены) и расход за месяц, один бюджет на весь ИИ в долларах (0 — ИИ не работает; кончился — ИИ молчит до 1-го числа), сроки хранения (расшифровка, документы клиента, квитанции, журнал ИИ; пустое поле — хранить, пока не удалите). Ночная уборка `/api/cron/cleanup` удаляет старое и файлы, на вкладке видно последнюю уборку. Сумму бюджета и сроки для документов и квитанций вписывает юрист |
| 14 | Кыргызский язык, PWA, финальная проверка | — |

## Решения владельца

| Когда | Решение |
|---|---|
| этап 1 | Сайт клиента всегда светлый и не зависит от темы телефона. Тёмная тема остаётся только в комнате консультации (как в макете `MainDark`). |
| этап 1 | Фиолетовый цвет ИИ — один набор (`--ai-…` в `tokens.css`). Тёмные цвета, которых нет в макете, подобраны и помечены «нет в макете». |
| этап 2 | Пароль клиента хранится в своей таблице как отпечаток scrypt (встроен в Node.js), без Supabase Auth и без Argon2. |
| этап 2 | Одноразовой ссылки для входа от юриста нет. Кнопка «Ссылка в личный кабинет» (`CabinetMain`, `CabinetLoginLink`) заменяется на «Отправить ссылку на вход / регистрацию» (этап 4). |
| этап 3 | Письма (Resend) подключаются позже. Пока ключа нет, письма с кодом и ссылкой видны только в журнале сервера разработчика. |
| этап 3 | Контакт администратора для «Потеряли телефон?» пока не указан (`adminContact` в `config/site.js`), на экране — «контакт уточняется». |
| этап 5 | Запись без регистрации. После записи клиенту предлагают «Создать кабинет»: имя и WhatsApp уже заполнены, остаются почта и пароль; кабинет сам соединяется с записью по номеру WhatsApp. |
| этап 5 | Отправленная квитанция запись не открывает: запись на следующую консультацию открывается, только когда юрист подтвердит оплату (миграция `20261223000200`). |
| этап 5 | Клиента узнаём по номеру WhatsApp; имя остаётся из первой записи. |
| этап 5 | Vercel — только для проверки во время разработки. К запуску: Supabase Pro (база остаётся там) и недорогой хостинг сайта, всего около 30 $ в месяц. Функции, которые есть только у Vercel, не используются. |
| этап 10г (1 января 2027) | ИИ чеки не читает: квитанцию проверяет сам юрист в «Платежи». Этап 10г не делаем. |
| этап 12 | В комнате помощник не вставляет текст в Google Документ сам: кнопка «Скопировать в документ» (вместо «Вставить в документ» макета `RoomAssistant`) копирует пункт и открывает вкладку «Документ», юрист вставляет его сам. |
| этап 13 | Один бюджет на весь ИИ в месяц, а не у каждой функции свой. |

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

- надпись account.title
- надпись account.hello
- надпись auth.toLogin
- надпись auth.step
- надпись auth.email
- надпись auth.password
- надпись auth.passwordPlaceholder
- надпись auth.repeatPassword
- надпись auth.forgot
- надпись auth.codeLabel
- надпись auth.remember30
- надпись auth.resend
- надпись auth.resendIn
- надпись auth.spamHint
- надпись auth.login.stepName
- надпись auth.login.title
- надпись auth.login.lead
- надпись auth.login.submit
- надпись auth.login.lockedButton
- надпись auth.login.noAccount
- надпись auth.login.createAccount
- надпись auth.code.stepName
- надпись auth.code.title
- надпись auth.code.lead
- надпись auth.code.submit
- надпись auth.code.back
- надпись auth.code.footer
- надпись auth.error.wrongPassword.title
- надпись auth.error.wrongPassword.text
- надпись auth.error.locked.title
- надпись auth.error.locked.text
- надпись auth.error.wrongCode
- надпись auth.error.codeFormat
- надпись auth.error.tooMany
- надпись auth.error.stepExpired
- надпись auth.error.nameRequired
- надпись auth.error.whatsapp
- надпись auth.error.email
- надпись auth.error.emailTaken
- надпись auth.error.whatsappTaken
- надпись auth.error.passwordRules
- надпись auth.error.passwordsDiffer
- надпись auth.error.consent
- надпись auth.error.fields
- надпись auth.signup.stepName
- надпись auth.signup.title
- надпись auth.signup.lead
- надпись auth.signup.name
- надпись auth.signup.whatsapp
- надпись auth.signup.emailHint
- надпись auth.signup.emailTakenLogin
- надпись auth.signup.emailTakenOr
- надпись auth.signup.emailTakenReset
- надпись auth.signup.consentBefore
- надпись auth.signup.consentLink
- надпись auth.signup.consentAfter
- надпись auth.signup.submit
- надпись auth.signup.haveAccount
- надпись auth.verify.stepName
- надпись auth.verify.title
- надпись auth.verify.lead
- надпись auth.verify.submit
- надпись auth.verify.changeEmail
- надпись auth.verify.footer
- надпись auth.done.title
- надпись auth.done.lead
- надпись auth.done.howLogin
- надпись auth.done.whatsapp
- надпись auth.done.toAccount
- надпись auth.rules.length
- надпись auth.rules.mix
- надпись auth.rules.notEmail
- надпись auth.rules.done
- надпись auth.rules.notDone
- надпись auth.reset.title
- надпись auth.reset.lead
- надпись auth.reset.submit
- надпись auth.reset.remembered
- надпись auth.reset.sentTitle
- надпись auth.reset.sentLead
- надпись auth.reset.sentValidity
- надпись auth.reset.sendAgain
- надпись auth.reset.sendAgainIn
- надпись auth.reset.otherEmail
- надпись auth.reset.newTitle
- надпись auth.reset.newFor
- надпись auth.reset.logoutOthers
- надпись auth.reset.save
- надпись auth.reset.doneTitle
- надпись auth.reset.doneLead
- надпись auth.reset.requestNew
- надпись auth.attemptsLeft.one
- надпись auth.attemptsLeft.few
- надпись auth.attemptsLeft.many
- надпись auth.error.mail
- надпись consultations.hello
- надпись consultations.count.one
- надпись consultations.count.few
- надпись consultations.count.many
- надпись consultations.summary
- надпись consultations.summaryNoneToday
- надпись consultations.summaryNoneWeek
- надпись consultations.summaryEmpty
- надпись consultations.form.title
- надпись consultations.form.client
- надпись consultations.form.clientPlaceholder
- надпись consultations.form.whatsapp
- надпись consultations.form.date
- надпись consultations.form.time
- надпись consultations.form.duration
- надпись consultations.minutes
- надпись consultations.form.channel
- надпись consultations.channel.settings
- надпись consultations.channel.video
- надпись consultations.channel.audio
- надпись consultations.channel.whatsapp
- надпись consultations.form.settingsNow
- надпись consultations.provider.video
- надпись consultations.provider.audio
- надпись consultations.provider.whatsapp
- надпись consultations.provider.otherVideo
- надпись consultations.providerName.daily
- надпись consultations.providerName.whereby
- надпись consultations.form.topic
- надпись consultations.form.topicPlaceholder
- надпись consultations.form.doc
- надпись consultations.form.docOptional
- надпись consultations.form.docAutoHint
- надпись consultations.form.docHint
- надпись consultations.form.submit
- надпись consultations.error.name
- надпись consultations.error.date
- надпись consultations.error.past
- надпись consultations.error.minutes
- надпись consultations.error.channel
- надпись consultations.error.doc
- надпись consultations.upcoming
- надпись consultations.past
- надпись consultations.copyLink
- надпись consultations.sendWhatsapp
- надпись consultations.accountLink
- надпись consultations.openDoc
- надпись consultations.bookedByClient
- надпись consultations.empty.title
- надпись consultations.empty.text
- надпись consultations.created.title
- надпись consultations.newCode.title
- надпись consultations.newCode.note
- надпись consultations.roomLink
- надпись consultations.messageLabel
- надпись consultations.close
- надпись consultations.account.title
- надпись consultations.account.note
- надпись consultations.message.room
- надпись consultations.message.account
- надпись home.title
- надпись home.lead
- надпись home.login
- надпись lawyer.login.title
- надпись lawyer.login.lead
- надпись lawyer.login.remember
- надпись lawyer.verify.title
- надпись lawyer.verify.label
- надпись lawyer.verify.lost
- надпись lawyer.verify.back
- надпись lawyer.lost.title
- надпись lawyer.lost.newPhone.title
- надпись lawyer.lost.newPhone.text
- надпись lawyer.lost.spare.title
- надпись lawyer.lost.spare.text
- надпись lawyer.lost.admin.title
- надпись lawyer.lost.admin.text
- надпись lawyer.adminUnknown
- надпись lawyer.setup.lead
- надпись lawyer.reset.lead
- надпись lawyer.error.tooManyCodes
- надпись lawyer.error.wrongCode
- надпись lawyer.error.lastDevice
- надпись lawyer.error.tooManyDevices
- надпись lawyer.error.failed
- надпись settings.tabs
- надпись settings.tab.security
- надпись security.title
- надпись security.offLead
- надпись security.onLead
- надпись security.off
- надпись security.on
- надпись security.install.title
- надпись security.install.text
- надпись security.install.ios
- надпись security.install.android
- надпись security.scan.title
- надпись security.scan.text
- надпись security.scan.manual
- надпись security.scan.qrAlt
- надпись security.scan.caption
- надпись security.code.hint
- надпись security.enable
- надпись security.devices
- надпись security.device.added
- надпись security.device.unbind
- надпись security.device.unbindAction
- надпись security.device.mainName
- надпись security.device.spareName
- надпись security.add
- надпись security.added
- надпись security.removed
- надпись security.tips.title
- надпись security.tips.two
- надпись security.tips.backup
- надпись security.tips.google
- надпись security.tips.admin
- надпись lawyer.reset.doneLead
- надпись lawyer.illustrationAlt
- надпись room.code.title
- надпись room.code.lead
- надпись room.code.legend
- надпись room.code.wrong
- надпись room.code.submit
- надпись room.code.hint
- надпись room.code.noCode
- надпись room.when.today
- надпись room.when.tomorrow
- надпись room.when.date
- надпись room.when.tz
- надпись room.duration.one
- надпись room.duration.few
- надпись room.duration.many
- надпись room.lawyer
- надпись room.entered.title
- надпись room.entered.text
- надпись showcase.title
- надпись showcase.lead
- надпись showcase.palette
- надпись showcase.palette.bk
- надпись showcase.palette.cab
- надпись showcase.palette.room
- надпись showcase.section.buttons
- надпись showcase.section.forms
- надпись showcase.section.feedback
- надпись showcase.section.data
- надпись showcase.section.shared
- надпись showcase.section.layout
- надпись showcase.section.blocks
- надпись showcase.button
- надпись showcase.chip.ok
- надпись showcase.chip.warn
- надпись showcase.chip.danger
- надпись showcase.icons
- надпись showcase.field.email
- надпись showcase.field.password
- надпись showcase.field.forgot
- надпись showcase.field.errorText
- надпись showcase.field.problem
- надпись showcase.field.optional
- надпись showcase.field.phone
- надпись showcase.field.phoneHint
- надпись showcase.code
- надпись showcase.duration
- надпись showcase.min30
- надпись showcase.min60
- надпись showcase.min90
- надпись showcase.connection
- надпись showcase.conn.site
- надпись showcase.conn.siteHint
- надпись showcase.conn.daily
- надпись showcase.conn.dailyHint
- надпись showcase.conn.whatsapp
- надпись showcase.conn.whatsappHint
- надпись showcase.toggle
- надпись showcase.toggleHint
- надпись showcase.upload
- надпись showcase.uploadHint
- надпись showcase.tabs
- надпись showcase.tab.law
- надпись showcase.tab.transcript
- надпись showcase.tab.ai
- надпись showcase.tabPanel
- надпись showcase.notice.danger
- надпись showcase.notice.warn
- надпись showcase.notice.info
- надпись showcase.notice.ok
- надпись showcase.notice.ai
- надпись showcase.toast.title
- надпись showcase.toast.text
- надпись showcase.modal.open
- надпись showcase.modal.title
- надпись showcase.modal.text
- надпись showcase.modal.ok
- надпись showcase.menu.open
- надпись showcase.menu.audio
- надпись showcase.menu.whatsapp
- надпись showcase.empty.title
- надпись showcase.empty.text
- надпись showcase.info.minutes
- надпись showcase.info.total
- надпись showcase.copy.link
- надпись showcase.qr
- надпись showcase.stepUp.open
- надпись showcase.stepUp.action
- надпись showcase.consent
- надпись showcase.consentLink
- надпись showcase.lawyer
- надпись showcase.main
- надпись showcase.aside
- надпись showcase.contactsEmpty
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
- надпись db.error.BOOKING_LOCKED
- надпись db.error.SLOT_TAKEN
- надпись db.error.OUTSIDE_SCHEDULE
- надпись db.error.DAY_OFF
- надпись db.error.TOO_SOON
- надпись db.error.TOO_FAR
- надпись db.error.PROBLEM_REQUIRED
- надпись db.error.PROBLEM_TOO_LONG
- надпись db.error.AGREEMENT_REQUIRED
- надпись db.error.NOT_FOUND
- надпись db.error.LOCKED
- надпись db.error.WRONG_CODE
- надпись db.error.ALREADY_SUBMITTED
- надпись db.error.RECEIPT_REQUIRED
- надпись db.error.AMOUNT_REQUIRED
- надпись db.error.BAD_TRANSFER_DATE
- надпись db.error.NOT_PENDING
- надпись db.error.CANNOT_MARK_PAID
- надпись db.error.FORBIDDEN
- надпись db.error.NOT_LIVE
- надпись db.error.CANNOT_START
- надпись db.error.CANNOT_CANCEL
- надпись db.error.APPEND_ONLY
- надпись db.error.EMAIL_TAKEN
- надпись db.error.WHATSAPP_TAKEN
- надпись db.error.WRONG_PASSWORD
- надпись db.error.CODE_EXPIRED
- надпись db.error.TOO_OFTEN
- надпись db.error.LINK_INVALID
- надпись db.error.WRONG_STATE
- надпись db.error.ALREADY_SENT
- надпись db.error.SETTINGS_MISSING
- надпись db.error.REQUISITES_MISSING
- надпись db.error.BAD_INPUT
- надпись db.error.INVALID_DATA
- надпись db.error.UNAVAILABLE
- надпись status.today
- надпись status.soon
- надпись status.done
- надпись mail.fromName
- надпись mail.loginCode.title
- надпись mail.loginCode.lead
- надпись mail.loginCode.validity
- надпись mail.loginCode.warning
- надпись mail.loginCode.footer
- надпись mail.signupCode.title
- надпись mail.signupCode.lead
- надпись mail.signupCode.validity
- надпись mail.signupCode.footer
- надпись mail.reset.title
- надпись mail.reset.lead
- надпись mail.reset.button
- надпись mail.reset.validity
- надпись mail.reset.footer
- надпись mail.lawyerReset.title
- надпись mail.lawyerReset.lead
- страница /about
