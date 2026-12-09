# Макет сайта «Правовая защита» — экраны

Версия от 8 декабря 2026. 72 экрана на 5 листах. Главное задание — `BUILD_PROMPT.md` (версия 3) в корне репозитория.

## Что в папке

- `screens/*.dc.html` — 72 экрана. Образец внешнего вида и текстов; повторять точно.
- `canvas.json` — листы (`pages`), размеры и названия экранов (`boards`), заметки на листах (`notes`).
- `all-screens.pdf` — все экраны картинками, по порядку листов. Номера экранов ниже совпадают с номерами в PDF.
- `assets/logo.png`, `assets/illustration-scales.jpg` — картинки; скопировать в `static/`.

## Как читать файлы экранов

- Разметка экрана — внутри `<x-dc>`; стили — в `<helmet><style>`. Служебные теги холста (`x-dc`, `helmet`, `sc-if`, `sc-for`, `dc-import`, `{{…}}`, класс `Component extends DCLogic`) в проект не переносить: это язык макета, не код сайта.
- `<sc-if value="{{x}}">` — блок виден при условии; `<sc-for list="{{items}}">` — повторяющийся блок; значения считает `renderVals()` внизу файла.
- Маленький файл с `<dc-import name="X" state="…">` — **вариант** экрана X (то же самое в другом состоянии): смотри X с этим значением. Варианты отмечены в таблице.
- Картинки подключены как `/_blob/82a9c785a73c590d5209efbe0158fab1` → `assets/logo.png` и `/_blob/b904b098b02fd6e69ce1f6c4e4d1a022` → `assets/illustration-scales.jpg`.
- Экраны с `Ky` в имени — кыргызская версия; кыргызские тексты брать оттуда.

Колонка «Адрес / компонент» заполнена на этапе 0: куда экран попадёт на сайте. Имена компонентов — по разделу 7 задания; уточняются на этапах, где экран делается.

## Лист «Главная и вход клиента» (`home`), 16 экранов

> Путь клиента: Главная → «Войти» → почта и пароль → письмо с кодом → код → личный кабинет.
> Ошибки: неверный пароль — «осталось 4 попытки»; 5 ошибок — пауза 15 минут; неверный код — «осталось 2 попытки».

> Регистрация: «Создать кабинет» на странице входа → имя, WhatsApp, почта, пароль → код из письма → кабинет создан → запись на консультацию.
> Ошибки показываем у каждого поля; введённое не стирается.

| № | Файл | Название | Размер | Вариант экрана | ИИ стр. | Адрес / компонент |
|---|---|---|---|---|---|---|
| 1 | `Home` | Главная страница (до входа) | 1440×1000 |  |  | `/` · `routes/(site)/+page.svelte`, `features/home/Hero` + блоки `HowItWorks`, `PriceLine`, `RoomCodeHint` |
| 2 | `ClientLogin` | Вход · шаг 1: почта и пароль | 1440×900 |  |  | `/login` · `auth/ClientLoginForm` |
| 3 | `ClientLoginWrong` | Вход · неверный пароль | 1440×900 | `ClientLogin` state="wrong" |  | `/login` · `ClientLoginForm` state="wrong" |
| 4 | `ClientLoginLocked` | Вход · 5 ошибок — пауза 15 минут | 1440×900 | `ClientLogin` state="locked" |  | `/login` · `ClientLoginForm` + `auth/LockedNotice` |
| 5 | `LoginCodeEmail` | Письмо с кодом входа | 820×680 |  |  | письмо · `server/email-templates/login-code.html` |
| 6 | `ClientLoginCode` | Вход · шаг 2: код из письма | 1440×900 | `ClientLogin` state="code" |  | `/login/code` · `auth/EmailCodeForm` |
| 7 | `ClientLoginCodeWrong` | Вход · неверный код | 1440×900 | `ClientLogin` state="codeWrong" |  | `/login/code` · `EmailCodeForm` state="wrong" |
| 8 | `ClientSignup` | Регистрация · шаг 1: данные и пароль | 1440×1060 |  |  | `/signup` · `auth/SignupForm`, `PasswordRules` |
| 9 | `ClientSignupErrors` | Регистрация · ошибки в полях | 1440×1060 | `ClientSignup` state="errors" |  | `/signup` · `SignupForm` с ошибками полей |
| 10 | `ClientSignupVerify` | Регистрация · шаг 2: подтверждение почты | 1440×1060 | `ClientSignup` state="verify" |  | `/signup/verify` · `auth/EmailCodeForm` (цель: регистрация); письмо — `signup-code.html` |
| 11 | `ClientSignupDone` | Регистрация · кабинет создан | 1440×1060 | `ClientSignup` state="done" |  | `/signup/done` |
| 12 | `ClientReset` | Забыли пароль · ввод почты | 1440×900 |  |  | `/reset` · `auth/ResetRequestForm` |
| 13 | `ClientResetSent` | Забыли пароль · ссылка отправлена | 1440×900 | `ClientReset` state="sent" |  | `/reset` · `ResetRequestForm` state="sent" |
| 14 | `ResetEmail` | Письмо со ссылкой для нового пароля | 820×680 |  |  | письмо · `server/email-templates/password-reset.html` |
| 15 | `ClientResetNew` | Забыли пароль · новый пароль | 1440×900 | `ClientReset` state="newpass" |  | `/reset/new/[token]` · `auth/NewPasswordForm` |
| 16 | `ClientResetDone` | Забыли пароль · пароль изменён | 1440×900 | `ClientReset` state="done" |  | `/reset/done` |

## Лист «Комната консультации» (`room`), 16 экранов

> ИИ в комнате адвоката: справа вкладки «Закон / Расшифровка / Помощник» — во всех экранах адвоката. Помощник видит заявку, документ и разговор; в документ вставляет только по кнопке. Клиент вкладок не видит.

| № | Файл | Название | Размер | Вариант экрана | ИИ стр. | Адрес / компонент |
|---|---|---|---|---|---|---|
| 17 | `Main` | Компьютер — светлая тема | 1440×900 |  |  | `/room/[id]` (клиент), `/cabinet/consultations/[id]/room` (юрист) · `room/*`, `RoomSideTabs` |
| 18 | `Phone` | Телефон — вкладка «Документ» | 390×844 |  |  | `/room/[id]` на телефоне · `room/MobileRoomTabs` |
| 19 | `RoomEndConfirm` | Подтверждение «Завершить» | 1440×900 |  |  | комната · `room/EndCallDialog` |
| 20 | `RoomConnectionMenu` | Адвокат: меню «Связь» | 1440×900 |  |  | комната юриста · `connection/ConnectionMenu` |
| 21 | `RoomConnectionSuggest` | Адвокат: подсказка «Перейти на звук» | 1440×900 | `RoomConnectionMenu` state="suggest" |  | комната юриста · `connection/QualitySuggestion` |
| 22 | `RoomAssistant` | Адвокат: вкладка «Помощник» (ИИ) | 1440×900 | `Main` role="lawyer" panel="assistant" | 10 | комната юриста · розетка `room.lawyer.tabs` ← `ai-features/lawyer-assistant` |
| 23 | `MainDark` | Компьютер — тёмная тема | 1440×900 | `Main` theme="dark" |  | комната · тот же компонент, тёмная тема (`themes.css`) |
| 24 | `RoomCode` | Вход по коду (перед ожиданием) | 1440×900 |  |  | `/room/[id]` (до входа) · `auth/RoomCodeForm` |
| 25 | `RoomSwitched` | Клиент: юрист переключил связь на звук | 1440×900 |  |  | комната клиента · `connection/SwitchedToast` |
| 26 | `RoomSwitchedWhatsApp` | Клиент: «Продолжим в WhatsApp» | 1440×900 | `RoomSwitched` mode="whatsapp" |  | комната клиента · `connection/WhatsAppFallbackDialog` |
| 27 | `Waiting` | Ожидание юриста | 1440×900 |  |  | `/room/[id]` (ожидание) · `room/WaitingScreen` + `room/TranscriptConsent` |
| 28 | `End` | Консультация завершена | 1440×900 |  |  | `/room/[id]` (конец) · `room/EndScreen`, `room/SummaryPending` |
| 29 | `MainKy` | КЫР — Компьютер | 1440×900 |  |  | как `Main`, тексты из `ky.json` (источник кыргызских текстов) |
| 30 | `PhoneKy` | КЫР — Телефон, «Документ» | 390×844 |  |  | как `Phone`, тексты из `ky.json` |
| 31 | `WaitingKy` | КЫР — Юристти күтүү | 1440×900 |  |  | как `Waiting`, тексты из `ky.json` |
| 32 | `EndKy` | КЫР — Консультация аяктады | 1440×900 |  |  | как `End`, тексты из `ky.json` |

## Лист «Кабинет юриста» (`cabinet`), 20 экранов

> ИИ в кабинете: кнопка «Помощник» в приветствии и «Суть от ИИ» в карточке консультации — на всех экранах кабинета. Экран 1а — помощник открыт справа.

| № | Файл | Название | Размер | Вариант экрана | ИИ стр. | Адрес / компонент |
|---|---|---|---|---|---|---|
| 33 | `CabinetMain` | 1 · Кабинет | 1440×1150 |  |  | `/cabinet` · `cabinet/ConsultationForm`, `ConsultationCard`; розетки `cabinet.greeting`, `cabinet.consultation.card` |
| 34 | `CabinetCreated` | 2 · Консультация создана | 1440×1150 |  |  | `/cabinet` · `cabinet/ConsultationCreatedDialog`, `WhatsAppMessage` |
| 35 | `CabinetLogin` | 0 · Вход юриста | 1440×1000 |  |  | `/cabinet/login` · `auth/LoginForm` |
| 36 | `CabinetLoginVerify` | 0б · Вход: код из Google Authenticator | 1440×1000 |  |  | `/cabinet/login/verify` · `auth/TwoFactorPrompt` |
| 37 | `CabinetLoginLost` | 0в · Вход: «Потеряли телефон?» | 1440×1100 | `CabinetLoginVerify` state="lost" |  | `/cabinet/login/verify` · `auth/LostPhoneHelp` |
| 38 | `CabinetEmpty` | 3 · Пустой кабинет | 1440×1150 | `CabinetMain` state="empty" |  | `/cabinet` · `ui/EmptyState` |
| 39 | `PhoneList` | 4 · Телефон — список | 390×844 |  |  | `/cabinet` на телефоне |
| 40 | `PhoneForm` | 4 · Телефон — новая консультация | 390×844 |  |  | `/cabinet` на телефоне · `ConsultationForm` |
| 41 | `CabinetLoginLink` | 3б · Ссылка в личный кабинет клиента | 1440×1150 |  |  | `/cabinet` · `cabinet/LoginLinkDialog` — после ответа на вопрос 10 |
| 42 | `CabinetAssistant` | 1а · Кабинет — Помощник открыт (ИИ) | 1440×1150 | `CabinetMain` assistant="{{ true }}" | 11 | `/cabinet` · розетка `cabinet.greeting` ← `ai-features/lawyer-assistant` |
| 43 | `CabinetAssistantKy` | 1б · КЫР — Кабинет, Жардамчы ачык (ИИ) | 1440×1220 |  | 12 | как `CabinetAssistant`, тексты из `ky.json` |
| 44 | `Payments` | 5 · Платежи — проверка квитанции | 1440×1100 |  |  | `/cabinet/payments` · `cabinet/PaymentRow`, `PaymentReviewPanel` |
| 45 | `PaymentsReject` | 6 · Платёж не найден — сообщение клиенту | 1440×1100 |  |  | `/cabinet/payments` · `cabinet/RejectPaymentDialog` |
| 46 | `PaymentsUnpaid` | 7 · Не оплачены — напоминание | 1440×1100 | `Payments` tab="unpaid" |  | `/cabinet/payments?tab=unpaid` · `cabinet/UnpaidRow`, `ReminderPanel` |
| 47 | `PaymentsPhone` | 8 · Телефон — платежи | 390×844 |  |  | `/cabinet/payments` на телефоне |
| 48 | `CabinetSettings` | 9 · Настройки — связь | 1440×1100 |  |  | `/cabinet/settings/connection` · `connection/ConnectionSettingsForm`, `cabinet/SettingsNav` |
| 49 | `CabinetSettingsSecurity` | 10 · Безопасность — включить вход в два шага | 1440×1100 | `CabinetSettings` tab="security" |  | `/cabinet/settings/security` · `auth/TwoFactorSetup` |
| 50 | `CabinetSettingsSecurityOn` | 11 · Безопасность — вход в два шага включён | 1440×1100 | `CabinetSettings` tab="security" security="on" |  | `/cabinet/settings/security` · `auth/TwoFactorDevices` |
| 51 | `CabinetSettingsSchedule` | 12 · Настройки — расписание (часы приёма) | 1440×1700 | `CabinetSettings` tab="schedule" |  | `/cabinet/settings/schedule` · `schedule/*` |
| 52 | `CabinetSettingsPayment` | 13 · Настройки — реквизиты (вымышленные) | 1440×1550 | `CabinetSettings` tab="payment" |  | `/cabinet/settings/payment` · `payment-details/*`, `shared/RequisitesCard` |

## Лист «Запись и оплата» (`booking`), 11 экранов

> Главное правило: первую консультацию клиент оплачивает ПОСЛЕ сеанса. Пока она не оплачена (квитанция не подтверждена адвокатом), вместо выбора времени он видит экран 5 — записаться на вторую нельзя.

| № | Файл | Название | Размер | Вариант экрана | ИИ стр. | Адрес / компонент |
|---|---|---|---|---|---|---|
| 53 | `BookRequest` | 1 · Запрос и выбор времени (клик = подпись соглашения) | 1440×1000 |  |  | `/book` · `booking/Stepper`, `ProblemForm`, `TimeSlotPicker`, `AgreementBox` |
| 54 | `BookConfirmed` | 2 · Вы записаны | 1440×1000 |  |  | `/book/confirmed` · `booking/BookedSummary` |
| 55 | `PayUpload` | 3 · После консультации — оплата и квитанция | 1440×1000 |  |  | `/pay/[id]` · `payment/PaymentSummary`, `PaymentCode`, `ReceiptUpload` |
| 56 | `PaySent` | 4 · Квитанция отправлена | 1440×1000 |  |  | `/pay/[id]/sent` · `payment/ReceiptSent` |
| 57 | `BookLocked` | 5 · Повторная запись без оплаты — закрыта | 1440×1000 | `BookRequest` locked="true" |  | `/book` · `booking/BookingLocked` |
| 58 | `PayPhone` | 6 · Телефон — квитанция | 390×844 |  |  | `/pay/[id]` на телефоне |
| 59 | `PayEmail` | 7 · Письмо адвокату с квитанцией | 820×760 |  |  | письмо · `server/email-templates/receipt-to-lawyer.html` |
| 60 | `ClientAccount` | 8 · Личный кабинет клиента — запись открыта | 1440×1100 |  |  | `/account` · `account/BookingStatusBanner`, `ConsultationHistoryCard` |
| 61 | `ClientAccountPending` | 9 · Личный кабинет — квитанция на проверке | 1440×1100 | `ClientAccount` state="pending" |  | `/account` · `BookingStatusBanner` state="pending" |
| 62 | `ClientRequestLink` | 10 · Вход в личный кабинет — получить ссылку | 1440×1000 |  |  | не делать (3.13) |
| 63 | `ClientRequestLinkSent` | 11 · Ссылка отправлена на почту | 1440×1000 | `ClientRequestLink` state="sent" |  | не делать (3.13) |

## Лист «ИИ-помощник» (`ai`), 9 экранов

> Правила ИИ на сайте: 1) ИИ не даёт юридических советов клиенту — только помогает описать, подготовиться и понять итоги. 2) Всё, что уходит клиенту (конспект, документ), сначала проверяет юрист. 3) Оплату подтверждает только юрист — ИИ лишь сверяет чек. 4) Клиент даёт согласие на обработку текста ИИ.

| № | Файл | Название | Размер | Вариант экрана | ИИ стр. | Адрес / компонент |
|---|---|---|---|---|---|---|
| 64 | `AiBookHelper` | 1а · Запрос — ИИ помогает описать проблему | 1440×1100 |  | 1 | `/book` · розетка `booking.problem` ← `ai-features/intake-helper` |
| 65 | `AiPrepList` | 2а · Вы записаны — что подготовить (ИИ) | 1440×1000 |  | 2 | `/book/confirmed` · розетка `booking.confirmed` ← `ai-features/prep-checklist` |
| 66 | `AiRoomClient` | Комната клиента — субтитры и перевод (ИИ) | 1440×900 |  | 3 | `/room/[id]` · розетка `room.client.panel` ← `ai-features/live-captions` |
| 67 | `AiSummary` | Консультация завершена — конспект и план (ИИ) | 1440×1150 |  | 4 | `/account/consultations/[id]` · розетка `account.consultation` ← `consultation-summary` |
| 68 | `AiReceipt` | 3а · Оплата — ИИ читает и сверяет чек | 1440×1000 |  | 5 | `/pay/[id]` · розетка `pay.receipt` ← `ai-features/receipt-check` |
| 69 | `AiCabinetInbox` | 1а · Кабинет — заявки с ИИ-метками и карточка клиента | 1440×1150 |  | 6 | `/cabinet` · розетка `cabinet.requests` ← `ai-features/request-triage` |
| 70 | `AiLawyerRoom` | Комната юриста — расшифровка и поиск по законам (ИИ) | 1440×1000 |  | 7 | комната юриста · розетка `room.lawyer.tabs` ← `live-notes`, `law-hints` |
| 71 | `AiDraftReview` | Итоги — юрист проверяет конспект и черновик (ИИ) | 1440×1100 |  | 8 | `/cabinet/consultations/[id]/summary` · `consultation-summary` |
| 72 | `AiPayments` | 5а · Платежи — автосверка чеков (ИИ) | 1440×1000 |  | 9 | `/cabinet/payments` · розетка `cabinet.payments` ← `receipt-check`, `cabinet/ConfirmMatchedDialog` |
