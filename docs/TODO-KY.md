# Что ещё не переведено на кыргызский (TODO-KY)

Всего: **1113**. Пока перевода нет, на сайте показан русский текст.

Как перевести: откройте файл `ky.json` из заголовка, найдите ключ и вместо `"TODO-KY"` впишите кыргызский текст. Слова в фигурных скобках (`{name}`, `{price}`) не переводите — это подстановки. Юридические тексты (соглашение, политика, согласия) машинно не переводятся: их пишет юрист.

Список собирает `node scripts/ky-todo.js` (попросите Claude Code обновить его после перевода). Витрина `/dev/components` в список не входит.

## `src/lib/ai-features/consultation-summary/i18n/ky.json` — 75

| Ключ | По-русски |
|---|---|
| `summary.card.preparing` | Итоги: ИИ готовит |
| `summary.card.failed` | Итоги: не получилось |
| `summary.card.review` | Итоги: нужна проверка |
| `summary.card.sent` | Конспект отправлен {date} |
| `summary.card.open` | Итоги |
| `summary.page.title` | Итоги консультации · {name} |
| `summary.page.lead` | Клиент получит конспект и документ только после вашего «Отправить». |
| `summary.page.back` | К консультациям |
| `summary.page.sentLead` | Конспект отправлен клиенту {date}. Изменить его уже нельзя. |
| `summary.preparing.title` | ИИ готовит конспект и черновик… |
| `summary.preparing.text` | Обычно меньше минуты. Страница обновится сама. Можно уйти — черновик сохранится. |
| `summary.failed.text` | Не получилось подготовить конспект. Консультация и оплата от этого не зависят. |
| `summary.failed.retry` | Повторить |
| `summary.failed.manual` | Написать самому |
| `summary.failed.manualHint` | «Написать самому» — пустые поля, заполните и отправьте как обычно. |
| `summary.failed.limit` | Попытки ИИ закончились. Напишите итоги сами. |
| `summary.notEnded` | Итоги появятся после завершения консультации. |
| `summary.for.title` | Конспект для клиента |
| `summary.main.label` | Коротко о главном |
| `summary.steps.title` | Шаги и сроки |
| `summary.steps.step` | Шаг {n} |
| `summary.steps.date` | Срок |
| `summary.steps.when` | Срок словами |
| `summary.steps.whenPlaceholder` | или словами: по необходимости |
| `summary.steps.note` | Пояснение (если нужно) |
| `summary.steps.noDate` | срок: впишите |
| `summary.steps.add` | Шаг |
| `summary.steps.remove` | Убрать шаг {n} |
| `summary.ky` | Отправить также на кыргызском (перевод ИИ) |
| `summary.doc.title` | Черновик: {title} |
| `summary.doc.titleEmpty` | Черновик документа |
| `summary.doc.name` | Название документа |
| `summary.doc.text` | Текст документа |
| `summary.doc.edit` | Править текст |
| `summary.doc.preview` | Готово |
| `summary.doc.template` | Другой шаблон |
| `summary.doc.gaps` | Фиолетовым — то, что ИИ не знает. Впишите сами или оставьте клиенту. |
| `summary.doc.empty` | Документа нет. Можно оставить так — клиент получит только конспект. |
| `summary.reviewed` | Я проверил конспект и документ |
| `summary.send` | Отправить клиенту |
| `summary.save` | Сохранить черновик |
| `summary.saved` | Черновик сохранён. |
| `summary.template.lead` | ИИ перепишет черновик документа по выбранному шаблону. Конспект и шаги не меняются. |
| `summary.template.legend` | Шаблон |
| `summary.template.rewrite` | Переписать |
| `summary.error.review` | Поставьте галочку «Я проверил конспект и документ». |
| `summary.error.empty` | Напишите «Коротко о главном». |
| `summary.error.translate` | Перевод на кыргызский не получился. Уберите галочку и отправьте без перевода или попробуйте ещё раз. |
| `summary.error.template` | ИИ не смог переписать документ. Черновик остался прежним. |
| `summary.client.badgePending` | Конспект составит ИИ · проверит юрист |
| `summary.client.pendingTitle` | Конспект готовится |
| `summary.client.pendingText` | Юрист проверит его и пришлёт сюда — на эту страницу и в личный кабинет. Обычно в тот же день. |
| `summary.client.pendingNote` | Пока можно открыть документ консультации и оплатить. |
| `summary.client.steps` | Что делать — по шагам |
| `summary.client.due` | до {date} |
| `summary.client.noDate` | срок уточнит юрист |
| `summary.client.pdf` | Скачать PDF |
| `summary.client.calendar` | Добавить сроки в календарь |
| `summary.client.toKy` | Кыргызча |
| `summary.client.toRu` | Русский |
| `summary.client.docTitle` | Ваш документ |
| `summary.client.docChecked` | Проверено юристом |
| `summary.client.docText` | Черновик подготовил ИИ по итогам разговора, юрист его проверил. Впишите то, что выделено, и подпишите. |
| `summary.client.docOpen` | Открыть документ |
| `summary.client.consultationDoc` | Документ консультации |
| `summary.client.pay` | Оплата |
| `summary.client.payLine` | {minutes} × {price} |
| `summary.client.payButton` | Оплатить и загрузить чек |
| `summary.client.paySent` | Квитанция отправлена — юрист проверит оплату. |
| `summary.client.paid` | Оплачено. Спасибо! |
| `summary.client.meta` | {minutes} · {lawyer} · {date} |
| `summary.client.print` | Напечатать или сохранить в PDF |
| `summary.client.back` | К итогам консультации |
| `aiFeature.consultation-summary.name` | Итоги консультации |
| `aiFeature.consultation-summary.about` | Конспект, шаги со сроками, черновик документа — клиент видит после «Отправить» · видит: вы → клиент |

## `src/lib/ai-features/intake-helper/i18n/ky.json` — 22

| Ключ | По-русски |
|---|---|
| `intake.title` | Опишите проблему своими словами |
| `intake.lead` | Пишите как получается — помощник сократит текст до {max} символов и спросит то, что юристу важно знать заранее. |
| `intake.story` | Что случилось |
| `intake.storyHint` | Здесь можно писать сколько угодно. |
| `intake.tooLong` | {count} символов — больше {max} |
| `intake.help` | Помочь сформулировать |
| `intake.busy` | Помощник читает… |
| `intake.consent` | Согласен(на), что мой текст обработает ИИ-помощник. Он не даёт юридических советов — только помогает описать вопрос. |
| `intake.consentLink` | Как мы храним данные |
| `intake.short` | Короткая версия |
| `intake.use` | Использовать этот текст |
| `intake.edit` | Поправить |
| `intake.keep` | Оставить мой |
| `intake.chosen` | Юрист увидит этот текст. Полный рассказ тоже сохранится. |
| `intake.keptLong` | Юрист увидит первые {max} символов, полный рассказ тоже сохранится. |
| `intake.questions` | Несколько коротких вопросов |
| `intake.questionsLead` | Ответы увидит только юрист. Можно пропустить. |
| `intake.answer` | Ваш ответ |
| `intake.preview` | Так заявку увидит юрист |
| `intake.answered` | Ответы: {done} из {all} |
| `aiFeature.intake-helper.name` | Помощь с заявкой |
| `aiFeature.intake-helper.about` | При записи сокращает рассказ клиента до 300 знаков и задаёт до 3 вопросов · видит: клиент |

## `src/lib/ai-features/law-hints/i18n/ky.json` — 2

| Ключ | По-русски |
|---|---|
| `aiFeature.law-hints.name` | Поиск законов |
| `aiFeature.law-hints.about` | Где искать на cbd.minjust.gov.kg, только со ссылкой · видит: вы |

## `src/lib/ai-features/lawyer-assistant/i18n/ky.json` — 39

| Ключ | По-русски |
|---|---|
| `assistant.close` | Свернуть помощника |
| `assistant.sees.cabinet` | Видит: ваши консультации, заявки и документы |
| `assistant.sees.room` | Видит: заявку, документы и разговор |
| `assistant.lock.cabinet` | Видите только вы. Клиентам помощник ничего не отправляет. |
| `assistant.lock.room` | Видите только вы. При показе экрана клиент увидит эту панель. |
| `assistant.who.draft` | Помощник · черновик |
| `assistant.who.clause` | Помощник · черновик пункта |
| `assistant.ask.label` | Вопрос помощнику |
| `assistant.ask.placeholder` | Спросите помощника… |
| `assistant.ask.send` | Отправить |
| `assistant.thinking` | …думает |
| `assistant.off` | Помощник сейчас недоступен. Всё остальное работает. |
| `assistant.limit` | Вопросов на сегодня больше нет — продолжим завтра. |
| `assistant.hello.cabinet` | Спросите о консультациях, заявках, оплатах или документах. |
| `assistant.hello.room` | Спросите, что уточнить у клиента, о сроках или попросите пункт документа. |
| `assistant.note` | Переписка не сохраняется: закрыли — начали заново. |
| `assistant.quick.today` | Что сегодня |
| `assistant.quick.today.q` | Что у меня сегодня и к чему подготовиться? |
| `assistant.quick.unpaid` | Кто не оплатил |
| `assistant.quick.unpaid.q` | Кто не оплатил консультации? |
| `assistant.quick.document` | Найти документ |
| `assistant.quick.document.q` | Найди документ клиента:  |
| `assistant.quick.message.q` | Напиши сообщение клиенту:  |
| `assistant.quick.clause` | Пункт документа |
| `assistant.quick.clause.q` | Предложи пункт документа:  |
| `assistant.quick.ask` | Что спросить |
| `assistant.quick.ask.q` | Что ещё уточнить у клиента по этой заявке? |
| `assistant.quick.dates` | Сроки |
| `assistant.quick.dates.q` | Какие сроки важны в этом деле? Что проверить в законе? |
| `assistant.ref.consultation` | Открыть консультацию |
| `assistant.ref.payments` | Открыть «Платежи» |
| `assistant.ref.law` | Открыть закон |
| `assistant.whatsapp` | Открыть в WhatsApp |
| `assistant.toDocument` | Скопировать в документ |
| `assistant.toDocument.done` | Скопировано — вставьте в документ (Ctrl+V) |
| `assistant.draft.note` | Помощник только пишет текст. Отправляете вы сами. |
| `assistant.gist` | Суть от ИИ |
| `aiFeature.lawyer-assistant.name` | Помощник |
| `aiFeature.lawyer-assistant.about` | Кнопка «Помощник», «Суть от ИИ» в карточках, вкладка в комнате · видит: вы |

## `src/lib/ai-features/live-captions/i18n/ky.json` — 2

| Ключ | По-русски |
|---|---|
| `aiFeature.live-captions.name` | Субтитры и перевод |
| `aiFeature.live-captions.about` | Субтитры русской речи, перевод на кыргызский · видит: вы и клиент |

## `src/lib/ai-features/live-notes/i18n/ky.json` — 2

| Ключ | По-русски |
|---|---|
| `aiFeature.live-notes.name` | Метки разговора |
| `aiFeature.live-notes.about` | «Дата», «Сумма», «Договорились», факты из разговора · видит: вы |

## `src/lib/ai-features/prep-checklist/i18n/ky.json` — 9

| Ключ | По-русски |
|---|---|
| `prep.title` | Что подготовить к консультации |
| `prep.lead` | Так вы не потратите платные минуты на поиски. Отмечайте, что уже есть. |
| `prep.byAi` | Список составил ИИ по вашей заявке |
| `prep.showKy` | Показать на кыргызском |
| `prep.showRu` | Показать на русском |
| `prep.loading` | Помощник составляет список… |
| `prep.missing` | Нет какого-то документа? Ничего страшного — приходите всё равно. |
| `aiFeature.prep-checklist.name` | Список документов |
| `aiFeature.prep-checklist.about` | После записи — какие бумаги взять с собой · видит: клиент |

## `src/lib/ai-features/request-triage/i18n/ky.json` — 25

| Ключ | По-русски |
|---|---|
| `triage.title` | Новые заявки |
| `triage.byAi` | Отсортировано ИИ |
| `triage.lead` | Сверху — срочные: где может истекать срок или человек остался без денег. |
| `triage.sort` | Порядок |
| `triage.sortAi` | Как предложил ИИ |
| `triage.sortTime` | По времени записи |
| `triage.urgent` | Срочно |
| `triage.repeat` | Повторный клиент |
| `triage.empty` | Новых заявок нет |
| `triage.card` | Карточка: {name} |
| `triage.cardAi` | Собрал ИИ из заявки |
| `triage.cardNoAi` | Клиент не давал согласия на ИИ — только данные сайта и текст заявки |
| `triage.when` | Консультация |
| `triage.before` | Раньше |
| `triage.newClient` | Новый клиент |
| `triage.wasBefore` | Уже был на консультации |
| `triage.debt` | Долгов |
| `triage.debtNo` | Нет |
| `triage.debtYes` | Есть неоплаченная |
| `triage.points` | Суть |
| `triage.docs` | Документы клиента · {count} |
| `triage.clarify` | Стоит уточнить на консультации |
| `triage.original` | Исходный текст заявки |
| `aiFeature.request-triage.name` | Разбор заявок |
| `aiFeature.request-triage.about` | Порядок заявок, метки, «Стоит уточнить» · видит: вы |

## `src/lib/ai-features/summary-translation/i18n/ky.json` — 2

| Ключ | По-русски |
|---|---|
| `aiFeature.summary-translation.name` | Перевод итогов |
| `aiFeature.summary-translation.about` | Кыргызский перевод итогов для клиента · видит: клиент |

## `src/lib/features/account/i18n/ky.json` — 3

| Ключ | По-русски |
|---|---|
| `account.title` | Личный кабинет |
| `account.hello` | Здравствуйте, {name} |
| `account.toPay` | Консультация ещё не оплачена: {amount}. Запись на следующую откроется после оплаты. |

## `src/lib/features/ai-settings/i18n/ky.json` — 34

| Ключ | По-русски |
|---|---|
| `settings.tab.ai` | ИИ |
| `aiSettings.features.title` | Функции ИИ |
| `aiSettings.features.lead` | Каждая функция выключена, пока вы её не включите. Справа — сколько потрачено в этом месяце. |
| `aiSettings.group.client` | Для клиента |
| `aiSettings.group.cabinet` | Для вас в кабинете |
| `aiSettings.group.room` | В комнате |
| `aiSettings.group.after` | После консультации |
| `aiSettings.needs.transcription` | Нужна расшифровка в Настройки → Связь |
| `aiSettings.needs.feature` | Работает вместе с «{name}» |
| `aiSettings.budget.title` | Бюджет на ИИ в месяц |
| `aiSettings.budget.label` | Не больше |
| `aiSettings.budget.unit` | $ в месяц |
| `aiSettings.budget.spent` | {month}: потрачено {spent} из {budget}. Счёт ведёт Claude API в долларах. |
| `aiSettings.budget.note` | Кончится бюджет — ИИ замолкает до 1-го числа, сайт работает как без ИИ. 0 $ — ИИ не работает совсем. |
| `aiSettings.budget.bad` | Впишите сумму в долларах, например 20 или 7,5. |
| `aiSettings.keep.title` | Сроки хранения |
| `aiSettings.keep.transcript.when` | после отправки итогов |
| `aiSettings.keep.documents` | Документы клиента |
| `aiSettings.keep.documents.when` | после консультации |
| `aiSettings.keep.receipts` | Квитанции |
| `aiSettings.keep.receipts.when` | после подтверждения оплаты |
| `aiSettings.keep.aiLog` | Журнал ИИ |
| `aiSettings.keep.aiLog.when` | только дата, функция и цена — без текста |
| `aiSettings.keep.bad` | Впишите число дней от 1 до 3650. Пустыми можно оставить только документы и квитанции. |
| `aiSettings.keep.note` | Пустое поле «—» — хранить, пока не удалите. Уборка — каждую ночь. |
| `aiSettings.keep.never` | Уборки ещё не было. |
| `aiSettings.keep.last` | Последняя: {when} — удалено {records} и {files}. |
| `aiSettings.keep.lastSkipped` | Последняя: {when} — не прошла, настройки ещё не сохранены. |
| `aiSettings.keep.records.one` | {count} запись |
| `aiSettings.keep.records.few` | {count} записи |
| `aiSettings.keep.records.many` | {count} записей |
| `aiSettings.keep.files.one` | {count} файл |
| `aiSettings.keep.files.few` | {count} файла |
| `aiSettings.keep.files.many` | {count} файлов |

## `src/lib/features/auth/i18n/ky.json` — 93

| Ключ | По-русски |
|---|---|
| `auth.toLogin` | Ко входу |
| `auth.step` | Шаг {n} из 2 |
| `auth.email` | Электронная почта |
| `auth.password` | Пароль |
| `auth.passwordPlaceholder` | Ваш пароль |
| `auth.repeatPassword` | Повторите пароль |
| `auth.forgot` | Забыли пароль? |
| `auth.codeLabel` | Код из письма |
| `auth.remember30` | Не спрашивать код на этом устройстве 30 дней |
| `auth.resend` | Отправить код ещё раз |
| `auth.resendIn` | Отправить код ещё раз · через {wait} |
| `auth.spamHint` | Письма нет? Загляните в папку «Спам». |
| `auth.login.stepName` | Пароль |
| `auth.login.title` | Вход в личный кабинет |
| `auth.login.lead` | Введите почту и пароль. Потом мы пришлём на почту код — это второй шаг защиты. |
| `auth.login.submit` | Войти |
| `auth.login.lockedButton` | Войти можно через {wait} |
| `auth.login.noAccount` | ещё нет кабинета? |
| `auth.login.createAccount` | Создать кабинет |
| `auth.code.stepName` | Код из письма |
| `auth.code.title` | Введите код из письма |
| `auth.code.lead` | Мы отправили 6 цифр на {email}. Код действует {min} минут. |
| `auth.code.submit` | Подтвердить и войти |
| `auth.code.back` | Назад к паролю |
| `auth.code.footer` | Письма нет? Загляните в папку «Спам». Код никому не сообщайте: юрист и сайт никогда его не спрашивают. |
| `auth.error.wrongPassword.title` | Неверная почта или пароль. |
| `auth.error.wrongPassword.text` | Проверьте раскладку и Caps Lock. {attempts} |
| `auth.error.locked.title` | Слишком много неверных попыток. |
| `auth.error.locked.text` | Вход закрыт на {min} минут — попробуйте снова в {time}. Не помните пароль — восстановите его по почте. |
| `auth.error.wrongCode` | Код не подходит. Возьмите код из последнего письма — старые коды не работают. {attempts} |
| `auth.error.codeFormat` | Введите все 6 цифр из письма. |
| `auth.error.tooMany` | Слишком много попыток. Попробуйте снова в {time}. |
| `auth.error.stepExpired` | Время на ввод кода вышло. Войдите ещё раз. |
| `auth.error.nameRequired` | Напишите, как к вам обращаться. |
| `auth.error.whatsapp` | Проверьте номер: после {prefix} нужно 9 цифр. |
| `auth.error.email` | Проверьте почту: она пишется так — {example}. |
| `auth.error.emailTaken` | Эта почта уже зарегистрирована. |
| `auth.error.whatsappTaken` | Этот номер WhatsApp уже привязан к другому кабинету. |
| `auth.error.passwordRules` | Пароль не подходит — посмотрите правила под полем. |
| `auth.error.passwordsDiffer` | Пароли не совпадают. |
| `auth.error.consent` | Без согласия кабинет создать нельзя. |
| `auth.error.fields` | Проверьте {count} поля, отмеченных красным. Остальное мы сохранили. |
| `auth.signup.stepName` | Ваши данные |
| `auth.signup.title` | Создать личный кабинет |
| `auth.signup.lead` | В кабинете — ваши записи, документы консультаций и оплаты. Входить будете по почте и паролю, а код придёт на почту. |
| `auth.signup.name` | Как к вам обращаться |
| `auth.signup.whatsapp` | Номер WhatsApp |
| `auth.signup.emailHint` | Сюда придут код подтверждения и коды для входа. |
| `auth.signup.emailTakenLogin` | Войти |
| `auth.signup.emailTakenOr` | или |
| `auth.signup.emailTakenReset` | восстановить пароль |
| `auth.signup.consentBefore` | Я согласен(на) с |
| `auth.signup.consentLink` | политикой конфиденциальности |
| `auth.signup.consentAfter` | и обработкой моих данных. |
| `auth.signup.submit` | Создать кабинет |
| `auth.signup.haveAccount` | Уже есть кабинет? |
| `auth.verify.stepName` | Подтверждение почты |
| `auth.verify.title` | Подтвердите почту |
| `auth.verify.lead` | Мы отправили 6 цифр на {email}. Так мы знаем, что коды для входа дойдут именно до вас. |
| `auth.verify.submit` | Подтвердить почту |
| `auth.verify.changeEmail` | Изменить почту |
| `auth.verify.footer` | Код действует {min} минут. Письма нет? Загляните в папку «Спам». |
| `auth.done.title` | Кабинет создан |
| `auth.done.lead` | Почта {email} подтверждена. Теперь можно записаться на консультацию. |
| `auth.done.howLogin` | Вход — по почте и паролю, потом код из письма. |
| `auth.done.whatsapp` | Ссылки на консультации по-прежнему придут в WhatsApp. |
| `auth.done.toAccount` | Перейти в кабинет |
| `auth.rules.length` | Не меньше {min} символов |
| `auth.rules.mix` | Буквы и цифры |
| `auth.rules.notEmail` | Не похож на почту |
| `auth.rules.done` | выполнено |
| `auth.rules.notDone` | не выполнено |
| `auth.reset.title` | Восстановление пароля |
| `auth.reset.lead` | Введите почту, которую указали при создании кабинета. Пришлём ссылку, по которой можно придумать новый пароль. |
| `auth.reset.submit` | Прислать ссылку |
| `auth.reset.remembered` | Вспомнили пароль? |
| `auth.reset.sentTitle` | Проверьте почту |
| `auth.reset.sentLead` | Если кабинет с почтой {email} есть, мы отправили на неё ссылку для нового пароля. |
| `auth.reset.sentValidity` | Ссылка действует {hours} час и только один раз. |
| `auth.reset.sendAgain` | Отправить ещё раз |
| `auth.reset.sendAgainIn` | Отправить ещё раз · через {wait} |
| `auth.reset.otherEmail` | Указать другую почту |
| `auth.reset.newTitle` | Новый пароль |
| `auth.reset.newFor` | Для кабинета {email} |
| `auth.reset.logoutOthers` | Выйти из кабинета на всех других устройствах |
| `auth.reset.save` | Сохранить пароль |
| `auth.reset.doneTitle` | Пароль изменён |
| `auth.reset.doneLead` | Войдите с новым паролем. После него, как обычно, придёт код на почту. На других устройствах кабинет закрыт. |
| `auth.reset.requestNew` | Попросить новую ссылку |
| `auth.attemptsLeft.one` | Осталась {count} попытка. |
| `auth.attemptsLeft.few` | Осталось {count} попытки. |
| `auth.attemptsLeft.many` | Осталось {count} попыток. |
| `auth.error.mail` | Не получилось отправить письмо. Попробуйте ещё раз через несколько минут. |

## `src/lib/features/booking/i18n/ky.json` — 37

| Ключ | По-русски |
|---|---|
| `book.title` | Запись на консультацию |
| `book.steps` | Шаги записи |
| `book.step.1` | Проблема и время |
| `book.step.2` | Консультация |
| `book.step.3` | Оплата и квитанция |
| `book.problem.title` | Опишите проблему |
| `book.problem.label` | Коротко, в чём ваш вопрос |
| `book.problem.hint` | Не указывайте имена и фамилии — достаточно описать ситуацию. Не больше {max} символов. Подробности — на консультации. |
| `book.name` | Как к вам обращаться |
| `book.whatsapp` | Номер WhatsApp |
| `book.whatsappHint` | Сюда придут ссылка на консультацию и код входа. |
| `book.time.title` | Выберите время |
| `book.time.lead` | Время Бишкека. Нажмите на удобное время — так вы подпишете соглашение ниже. |
| `book.time.pick` | Записаться на {day}, {time} |
| `book.time.empty` | Свободного времени пока нет. Загляните позже — юрист открывает новые дни. |
| `book.agreement.title` | Нажимая на время, вы подписываете соглашение о платной консультации |
| `book.agreement.terms` | {price} сом за каждую полную минуту. Оплата — после консультации. Пока консультация не оплачена, записаться на следующую нельзя. |
| `book.agreement.heading` | Соглашение |
| `book.locked.title` | Запись откроется после оплаты прошлой консультации |
| `book.locked.text` | Консультация {day} длилась {minutes} полных минут — {amount}. По соглашению запись на следующую консультацию открывается с момента оплаты. |
| `book.locked.textShort` | У вас есть неоплаченная консультация. По соглашению запись на следующую открывается с момента оплаты. |
| `book.locked.rejected` | Юрист не нашёл прошлый перевод. Проверьте квитанцию и отправьте её ещё раз. |
| `book.locked.amount` | К оплате |
| `book.locked.code` | Ваш код платежа |
| `book.locked.pending` | Уже отправили квитанцию? Запись откроется, как только адвокат подтвердит оплату. |
| `book.done.title` | Вы записаны на консультацию |
| `book.done.signed` | Соглашение подписано |
| `book.done.when` | Время Бишкека · {minutes} минут |
| `book.done.next` | Что дальше |
| `book.done.step1` | Ссылка на консультацию и код входа придут в WhatsApp на номер {phone}. |
| `book.done.step2` | В назначенное время откройте ссылку и введите код. |
| `book.done.step3` | После консультации оплатите {price} сом за каждую полную минуту. Без оплаты записаться на следующую нельзя. |
| `book.done.account` | Создать кабинет |
| `book.done.accountHint` | В кабинете видны ваши консультации и платежи. Номер WhatsApp уже заполнен — останется почта и пароль. |
| `book.done.agreement` | Текст соглашения |
| `book.locked.waiting` | Квитанция уже у юриста. Запись откроется, как только он подтвердит оплату. |
| `book.locked.pay` | Оплатить и загрузить квитанцию |

## `src/lib/features/connection/i18n/ky.json` — 37

| Ключ | По-русски |
|---|---|
| `settings.tab.connection` | Связь |
| `connection.main.title` | Основной способ |
| `connection.main.lead` | Так проходят все консультации, если в форме не выбрано другое. |
| `connection.option.video` | Видео на сайте |
| `connection.option.audioVia` | через {provider}, без камер |
| `connection.backup.title` | Запасной способ |
| `connection.backup.lead` | Что включить, если основной не справляется. Переключаете вы — в комнате кнопкой «Связь». |
| `connection.backup.audioHint` | тот же сервис, без камер |
| `connection.backup.other` | Другой видеосервис |
| `connection.backup.whatsappHint` | звонок клиенту, таймер на сайте |
| `connection.hints.title` | Подсказки во время консультации |
| `connection.suggest.title` | Предлагать перейти на звук, если видео тормозит |
| `connection.suggest.hint` | Подсказка появится только у вас. Решение всегда за вами. |
| `connection.suggest.after` | через |
| `connection.suggest.unit` | сек |
| `connection.suggest.label` | Сколько секунд ждать |
| `connection.whatsapp.title` | Если связь пропала — показать клиенту «Продолжим в WhatsApp» |
| `connection.whatsapp.hint` | Клиент увидит, что вы позвоните ему в WhatsApp, а время консультации считается дальше. |
| `connection.save` | Сохранить |
| `connection.note` | В списке только сервисы, подключённые при установке сайта. Новый сервис подключает программист. |
| `connection.saved` | Настройки связи сохранены. Они действуют со следующей консультации. |
| `connection.noneConnected` | Видеосервис ещё не подключён. Выбор сохранится и заработает, когда программист подключит сервис. |
| `connection.error.main` | Выберите основной способ из списка. |
| `connection.error.backup` | Выберите запасной способ из списка. |
| `connection.error.seconds` | Укажите от {min} до {max} секунд. |
| `connection.test.open` | Пробный звонок — проверить связь |
| `connection.test.title` | Пробный звонок |
| `connection.test.text` | Так вас увидит и услышит клиент. Звонок видите только вы, он закончится сам через 15 минут. |
| `connection.test.joining` | Подключаемся… |
| `connection.test.net.good` | Связь хорошая |
| `connection.test.net.warning` | Связь неустойчивая — может помочь «Только звук» |
| `connection.test.net.bad` | Связь плохая — лучше «Только звук» или WhatsApp |
| `connection.test.net.unknown` | Проверяем связь… |
| `connection.test.failed` | Не удалось начать пробный звонок. Попробуйте ещё раз чуть позже. |
| `connection.test.notConnected` | Видеосервис ещё не подключён — пробный звонок появится, когда программист его подключит. |
| `connection.test.detail` | Код для программиста: {code} |
| `connection.test.end` | Закончить пробный звонок |

## `src/lib/features/consultations/i18n/ky.json` — 76

| Ключ | По-русски |
|---|---|
| `consultations.hello` | Здравствуйте, {name} |
| `consultations.count.one` | {count} консультация |
| `consultations.count.few` | {count} консультации |
| `consultations.count.many` | {count} консультаций |
| `consultations.summary` | Сегодня {today}, на этой неделе — {week}. |
| `consultations.summaryNoneToday` | Сегодня консультаций нет, на этой неделе — {week}. |
| `consultations.summaryNoneWeek` | Сегодня и на этой неделе консультаций нет. |
| `consultations.summaryEmpty` | Консультаций пока нет — создайте первую за минуту. |
| `consultations.form.title` | Новая консультация |
| `consultations.form.client` | Клиент |
| `consultations.form.clientPlaceholder` | Имя и первая буква фамилии, например «Айгуль С.» |
| `consultations.form.whatsapp` | WhatsApp клиента |
| `consultations.form.date` | Дата |
| `consultations.form.time` | Время (Бишкек) |
| `consultations.minutes` | {count} мин |
| `consultations.form.channel` | Как проводим |
| `consultations.channel.settings` | По настройкам |
| `consultations.channel.video` | Видео |
| `consultations.channel.audio` | Звук |
| `consultations.channel.whatsapp` | WhatsApp |
| `consultations.form.settingsNow` | Сейчас в настройках: {main}, запасной — {backup}. |
| `consultations.provider.video` | видео на сайте ({provider}) |
| `consultations.provider.audio` | только звук |
| `consultations.provider.whatsapp` | звонок в WhatsApp |
| `consultations.provider.otherVideo` | другой видеосервис ({provider}) |
| `consultations.providerName.daily` | Daily |
| `consultations.providerName.whereby` | Whereby |
| `consultations.form.topicPlaceholder` | Коротко, например «Трудовой спор» |
| `consultations.form.doc` | Ссылка на Google Документ |
| `consultations.form.docOptional` | необязательно |
| `consultations.form.docAutoHint` | Если оставить пустым, документ создастся сам. |
| `consultations.form.docHint` | Создайте документ в Google Документах, откройте доступ по ссылке и вставьте её сюда. |
| `consultations.form.submit` | Создать консультацию |
| `consultations.error.name` | Напишите имя клиента. |
| `consultations.error.date` | Проверьте дату и время. |
| `consultations.error.past` | Это время уже прошло. Проверьте дату. |
| `consultations.error.minutes` | Выберите длительность. |
| `consultations.error.channel` | Выберите, как проводим. |
| `consultations.error.doc` | Нужна ссылка на Google Документ — она начинается с https://docs.google.com/ |
| `consultations.upcoming` | Ближайшие консультации |
| `consultations.past` | Прошедшие |
| `consultations.copyLink` | Скопировать ссылку |
| `consultations.sendWhatsapp` | Отправить в WhatsApp |
| `consultations.accountLink` | Отправить ссылку на вход / регистрацию |
| `consultations.bookedByClient` | Записался сам |
| `consultations.empty.title` | Здесь появятся ваши консультации |
| `consultations.empty.text` | Создайте первую: заполните форму слева. Ссылку и код вы сразу сможете отправить клиенту в WhatsApp. |
| `consultations.created.title` | Готово! Консультация создана |
| `consultations.newCode.title` | Новый код для клиента |
| `consultations.newCode.note` | Старый код больше не работает — отправьте клиенту это сообщение. |
| `consultations.roomLink` | Ссылка на комнату |
| `consultations.messageLabel` | Сообщение клиенту |
| `consultations.close` | Закрыть |
| `consultations.account.title` | Ссылка на вход / регистрацию |
| `consultations.account.note` | Клиент входит в личный кабинет по почте и паролю. Если кабинета ещё нет, он создаст его по второй ссылке. |
| `consultations.message.room` | Здравствуйте! Ваша консультация {date} в {time}. Ссылка: {url} Код: {code} |
| `consultations.message.account` | Здравствуйте, {name}! Ваш личный кабинет: {loginUrl} Если вы ещё не зарегистрированы, создайте кабинет: {signupUrl} Там ваши консультации, документы и квитанции. |
| `consultations.enterRoom` | Войти в комнату |
| `consultations.move.open` | Перенести |
| `consultations.move.title` | Перенести консультацию |
| `consultations.move.now` | {name} · сейчас {date}, {time} · {minutes} мин |
| `consultations.move.loading` | Загружаем свободное время… |
| `consultations.move.failed` | Не удалось загрузить свободное время. Закройте окно и попробуйте ещё раз. |
| `consultations.move.note` | Показаны только свободные часы из вашего расписания. Нажмите на время — консультация перенесётся, и появится сообщение для клиента. |
| `consultations.cancel.open` | Отменить |
| `consultations.cancel.title` | Отменить консультацию? |
| `consultations.cancel.text` | {name} · {date}, {time}. Время освободится, на него сможет записаться другой клиент. |
| `consultations.cancel.reason` | Причина — клиент увидит её в сообщении |
| `consultations.cancel.confirm` | Отменить консультацию |
| `consultations.cancel.keep` | Не отменять |
| `consultations.moved.title` | Консультация перенесена |
| `consultations.cancelled.title` | Консультация отменена |
| `consultations.cancelled.note` | Время освободилось. Отправьте клиенту это сообщение. |
| `consultations.message.moved` | Здравствуйте! Консультация перенесена на {date} в {time} (время Бишкека). Ссылка: {url} Код: {code} |
| `consultations.message.cancel` | Здравствуйте! К сожалению, консультация {date} в {time} отменена. Причина: {reason} Записаться на другое время: {url} |
| `consultations.message.cancelNoReason` | Здравствуйте! К сожалению, консультация {date} в {time} отменена. Записаться на другое время: {url} |

## `src/lib/features/home/i18n/ky.json` — 3

| Ключ | По-русски |
|---|---|
| `home.title` | Консультации по самостоятельной защите |
| `home.lead` | Юрист Нурбек Токтакунов разъяснит ваши права и возможности и поможет самому составить документ — заявление, жалобу или требование. |
| `home.login` | Войти в личный кабинет |

## `src/lib/features/install-app/i18n/ky.json` — 3

| Ключ | По-русски |
|---|---|
| `offline.title` | Нет интернета |
| `offline.text` | Страница откроется, когда связь вернётся. Запись, консультация и оплата работают только с интернетом. |
| `offline.retry` | Попробовать снова |

## `src/lib/features/law-search/i18n/ky.json` — 14

| Ключ | По-русски |
|---|---|
| `lawSearch.title` | Законы КР |
| `lawSearch.badge` | Поиск ИИ |
| `lawSearch.label` | Что найти |
| `lawSearch.placeholder` | Например: сроки выплаты при увольнении |
| `lawSearch.submit` | Поиск |
| `lawSearch.searching` | Ищу… |
| `lawSearch.cardBadge` | ИИ подсказывает |
| `lawSearch.open` | Открыть текст |
| `lawSearch.toDocument` | В документ |
| `lawSearch.added` | Уже у клиента |
| `lawSearch.nothing` | Поиск не нашёл подходящих актов на сайте Минюста. Попробуйте другие слова. |
| `lawSearch.keywords` | Можно поискать на сайте Минюста по словам: |
| `lawSearch.check` | ИИ подсказывает, где искать. Номер и действующую редакцию статьи проверяете вы. Каждая подсказка — только со ссылкой на cbd.minjust.gov.kg. |
| `lawSearch.error.empty` | Напишите, что найти. |

## `src/lib/features/lawyer-auth/i18n/ky.json` — 56

| Ключ | По-русски |
|---|---|
| `lawyer.login.title` | Вход в кабинет |
| `lawyer.login.lead` | Только для юриста. Клиенты входят по ссылке из WhatsApp. |
| `lawyer.login.remember` | Запомнить меня на этом устройстве |
| `lawyer.verify.title` | Код из приложения |
| `lawyer.verify.label` | Код входа |
| `lawyer.verify.lost` | Потеряли телефон? |
| `lawyer.verify.back` | Назад к паролю |
| `lawyer.lost.title` | Если телефона нет под рукой |
| `lawyer.lost.newPhone.title` | Новый телефон? |
| `lawyer.lost.newPhone.text` | Установите Google Authenticator и войдите в тот же Google-аккаунт — коды вернутся сами. |
| `lawyer.lost.spare.title` | Есть запасное устройство? |
| `lawyer.lost.spare.text` | Откройте Google Authenticator на нём и введите код оттуда. |
| `lawyer.lost.admin.title` | Нет ни того, ни другого? |
| `lawyer.lost.admin.text` | Напишите администратору сайта: {admin}. Он сбросит вход в два шага, и вы настроите его заново. |
| `lawyer.adminUnknown` | контакт уточняется |
| `lawyer.setup.lead` | Последний шаг перед кабинетом: привяжите телефон. Без кода из телефона в кабинет не войти. |
| `lawyer.reset.lead` | Укажите почту кабинета — пришлём ссылку для нового пароля. |
| `lawyer.error.tooManyCodes` | Слишком много попыток. Подождите до {time} и введите код снова. |
| `lawyer.error.wrongCode` | Код не подходит. Введите 6 цифр, которые видны в приложении сейчас. |
| `lawyer.error.lastDevice` | Это единственное устройство. Сначала добавьте другое, потом отвяжите это. |
| `lawyer.error.tooManyDevices` | Можно привязать не больше {max} устройств. |
| `lawyer.error.failed` | Не получилось. Попробуйте ещё раз через минуту. |
| `settings.tabs` | Разделы настроек |
| `settings.tab.security` | Безопасность |
| `security.title` | Вход в два шага |
| `security.offLead` | После пароля сайт спросит 6 цифр из Google Authenticator на вашем телефоне. Даже если пароль украдут, без телефона в кабинет не войти. |
| `security.onLead` | При входе с нового устройства сайт спрашивает пароль и код из Google Authenticator. |
| `security.off` | Выключен |
| `security.on` | Включён |
| `security.install.title` | Установите Google Authenticator на телефон |
| `security.install.text` | Приложение бесплатное. Войдите в нём в свой Google-аккаунт — тогда коды не пропадут, если телефон потеряется. |
| `security.install.ios` | Для iPhone — App Store |
| `security.install.android` | Для Android — Google Play |
| `security.scan.title` | Отсканируйте QR-код |
| `security.scan.text` | В приложении нажмите «+» → «Сканировать QR-код» и наведите камеру на код справа. |
| `security.scan.manual` | Не получается? Нажмите «Ввести ключ настройки» и введите: |
| `security.scan.qrAlt` | QR-код для Google Authenticator |
| `security.scan.caption` | {site.name} · кабинет |
| `security.code.hint` | Код меняется каждые 30 секунд — вводите тот, что виден сейчас. |
| `security.enable` | Включить вход в два шага |
| `security.devices` | Привязанные устройства · {count} |
| `security.device.added` | Google Authenticator · добавлено {date} |
| `security.device.unbind` | Отвязать |
| `security.device.unbindAction` | Отвязать «{name}» |
| `security.device.mainName` | Основной телефон |
| `security.device.spareName` | Запасное устройство |
| `security.add` | Добавить устройство |
| `security.added` | Устройство добавлено. |
| `security.removed` | Устройство отвязано. |
| `security.tips.title` | Чтобы не потерять доступ |
| `security.tips.two` | Держите привязанными два устройства: если одно потеряется, войдёте со второго. |
| `security.tips.backup` | В Google Authenticator включите сохранение в Google-аккаунт — на новом телефоне коды вернутся. |
| `security.tips.google` | Защитите и сам Google-аккаунт: надёжный пароль и его собственная двухэтапная проверка. |
| `security.tips.admin` | Если пропали оба устройства, вход в два шага сбрасывает администратор сайта: {admin}. |
| `lawyer.reset.doneLead` | Войдите с новым паролем и кодом из Google Authenticator. На других устройствах кабинет закрыт. |
| `lawyer.illustrationAlt` | Иллюстрация: весы правосудия между колоннами, свиток закона и солнце |

## `src/lib/features/payment-details/i18n/ky.json` — 51

| Ключ | По-русски |
|---|---|
| `requisites.example` | Вымышленные реквизиты для проверки сайта. |
| `requisites.exampleText` | Перед запуском замените их настоящими — клиенты будут переводить деньги именно сюда. |
| `requisites.missing` | Реквизиты ещё не заполнены — клиенты пока не видят, куда платить. |
| `requisites.show` | Показывать клиентам |
| `requisites.bank.title` | Банковский счёт |
| `requisites.bank.lead` | Эти данные клиент видит на странице оплаты после консультации. |
| `requisites.recipientHint` | Как в банке — фамилия, имя, отчество или название ИП. |
| `requisites.field.bankName` | Банк |
| `requisites.field.bik` | БИК |
| `requisites.field.account` | Номер счёта |
| `requisites.field.inn` | ИНН получателя |
| `requisites.innHint` | 14 цифр. Нужен, если банк клиента его спросит. |
| `requisites.phoneWay.lead` | Если клиенту удобнее перевести через приложение банка по номеру. |
| `requisites.phoneWay.off` | Сейчас выключено. |
| `requisites.field.phoneBank` | Банк или кошелёк |
| `requisites.field.phone` | Номер телефона |
| `requisites.purpose.lead` | Код платежа подставляется сам — по нему вы узнаёте, кто заплатил. |
| `requisites.field.purpose` | Текст для клиента |
| `requisites.purpose.sees` | Клиент увидит: |
| `requisites.preview.title` | Так клиент увидит реквизиты |
| `requisites.save` | Сохранить реквизиты |
| `requisites.saveHint` | Для изменения реквизитов сайт попросит код из Google Authenticator ещё раз. |
| `requisites.saved` | Реквизиты сохранены. Клиенты уже видят новые. |
| `requisites.stepUpAction` | Сохранить новые реквизиты |
| `requisites.change.title` | Сменить реквизиты? |
| `requisites.change.go` | Продолжить |
| `requisites.change.back` | Назад |
| `requisites.history.title` | История изменений |
| `requisites.history.lead` | Каждое сохранение записывается сюда. Записи нельзя изменить или удалить. В старых платежах остаются реквизиты, которые видел клиент. |
| `requisites.history.install` | при установке сайта |
| `requisites.history.firstExample` | вымышленные, для проверки сайта |
| `requisites.history.firstReal` | первые реквизиты |
| `requisites.history.empty` | Изменений пока не было. |
| `requisites.history.more` | Показать ещё |
| `requisites.history.on` | показывать клиентам |
| `requisites.history.off` | не показывать |
| `requisites.history.none` | — |
| `requisites.error.form` | Не получилось прочитать форму. Обновите страницу. |
| `requisites.error.recipient` | Укажите получателя — как в банке. |
| `requisites.error.ways` | Включите хотя бы один способ оплаты — иначе клиенту некуда платить. |
| `requisites.error.bankName` | Укажите банк. |
| `requisites.error.account` | Номер счёта — от 10 до 20 цифр. |
| `requisites.error.bik` | БИК — 6 цифр. |
| `requisites.error.inn` | ИНН — 14 цифр. |
| `requisites.error.phone` | Номер телефона — {code} и ещё 9 цифр. |
| `requisites.error.purpose` | Напишите текст назначения перевода. |
| `requisites.error.purposeTag` | Оставьте в тексте метку {tag} — вместо неё сайт подставит код платежа. |
| `requisites.change.text.one` | У {count} клиента есть неоплаченная консультация или квитанция на проверке. Они увидят новые реквизиты. Если кто-то уже перевёл деньги на старый счёт, платёж придёт туда. |
| `requisites.change.text.few` | У {count} клиентов есть неоплаченные консультации или квитанции на проверке. Они увидят новые реквизиты. Если кто-то уже перевёл деньги на старый счёт, платёж придёт туда. |
| `requisites.change.text.many` | У {count} клиентов есть неоплаченные консультации или квитанции на проверке. Они увидят новые реквизиты. Если кто-то уже перевёл деньги на старый счёт, платёж придёт туда. |
| `requisites.purpose.default` | Оплата консультации, код {tag} |

## `src/lib/features/payment/i18n/ky.json` — 53

| Ключ | По-русски |
|---|---|
| `pay.title` | Оплата консультации |
| `pay.lead` | Переведите сумму на счёт адвоката и загрузите квитанцию — она сразу придёт ему на почту. |
| `pay.due.title` | К оплате |
| `pay.due.consultation` | Консультация |
| `pay.due.minutes` | Полных минут |
| `pay.due.price` | Цена минуты |
| `pay.due.total` | Итого |
| `pay.due.short` | {day} · {minutes} мин × {price} |
| `pay.receipt.title` | Квитанция об оплате |
| `pay.receipt.short` | Загрузите квитанцию |
| `pay.file.label` | Файл квитанции |
| `pay.file.hint` | Фото или скриншот: JPG, PNG или PDF, до {mb} МБ |
| `pay.file.camera` | Сфотографировать |
| `pay.file.gallery` | Из галереи |
| `pay.file.uploading` | загружается… |
| `pay.file.uploaded` | загружено |
| `pay.amount` | Сумма перевода, {currency} |
| `pay.date` | Дата перевода |
| `pay.comment` | Комментарий |
| `pay.optional` | необязательно |
| `pay.comment.placeholder` | Например: перевела с карты мужа |
| `pay.send` | Отправить квитанцию адвокату |
| `pay.sending` | Отправляем… |
| `pay.lockNote` | Запись и ссылка на следующую консультацию откроются только после оплаты этой. |
| `pay.lockNote.short` | Ссылка на следующую консультацию — только после оплаты |
| `pay.noRequisites` | Реквизиты пока не указаны. Юрист пришлёт их в WhatsApp. |
| `pay.rejected.title` | Адвокат не нашёл перевод по прошлой квитанции |
| `pay.rejected.no_code` | В назначении перевода не было кода платежа. |
| `pay.rejected.not_received` | Перевод пока не поступил на счёт. |
| `pay.rejected.amount_mismatch` | Сумма перевода не совпала. |
| `pay.rejected.other` | Проверьте перевод и загрузите квитанцию ещё раз. |
| `pay.rejected.note` | Адвокат пишет: «{note}» |
| `pay.error.file` | Загрузите квитанцию — фото, скриншот или PDF. |
| `pay.error.empty` | Файл пустой. Выберите другой. |
| `pay.error.tooBig` | Файл больше {mb} МБ — сожмите фото или сделайте скриншот. |
| `pay.error.type` | Подходит только JPG, PNG или PDF. |
| `pay.error.broken` | Файл не открывается. Сделайте новое фото или скриншот. |
| `pay.error.upload` | Файл не загрузился. Проверьте интернет и выберите его ещё раз. |
| `pay.error.amount` | Укажите сумму перевода цифрами. |
| `pay.error.date` | Дата перевода — не раньше дня консультации и не позже сегодня. |
| `pay.error.comment` | Комментарий — не длиннее {max} символов. |
| `pay.error.sent` | Квитанция уже отправлена. |
| `pay.error.tooOften` | Слишком много попыток. Попробуйте завтра или напишите юристу в WhatsApp. |
| `pay.error.unavailable` | Не получилось отправить. Попробуйте ещё раз через минуту. |
| `pay.error.form` | Проверьте поля формы. |
| `pay.sent.title` | Квитанция отправлена |
| `pay.sent.lead` | Адвокат получил её на электронную почту. Спасибо за оплату! |
| `pay.sent.leadSaved` | Квитанция сохранена — адвокат увидит её в своём кабинете. Спасибо за оплату! |
| `pay.sent.meta` | {amount} · код платежа {code} · отправлено {day} в {time} |
| `pay.sent.next` | Адвокат сверит оплату по коду. Как только он её подтвердит, откроется запись на следующую консультацию. |
| `pay.sent.openDoc` | Открыть документ консультации |
| `pay.confirmed.title` | Оплата подтверждена |
| `pay.confirmed.lead` | Спасибо! Можно записаться на следующую консультацию. |

## `src/lib/features/payments/i18n/ky.json` — 104

| Ключ | По-русски |
|---|---|
| `payments.title` | Платежи |
| `payments.lead` | Сверьте перевод в своём онлайн-банке по коду и подтвердите здесь. |
| `payments.total.review` | Ждут проверки |
| `payments.total.open` | Не оплачены |
| `payments.total.month.1` | Подтверждено в январе |
| `payments.total.month.2` | Подтверждено в феврале |
| `payments.total.month.3` | Подтверждено в марте |
| `payments.total.month.4` | Подтверждено в апреле |
| `payments.total.month.5` | Подтверждено в мае |
| `payments.total.month.6` | Подтверждено в июне |
| `payments.total.month.7` | Подтверждено в июле |
| `payments.total.month.8` | Подтверждено в августе |
| `payments.total.month.9` | Подтверждено в сентябре |
| `payments.total.month.10` | Подтверждено в октябре |
| `payments.total.month.11` | Подтверждено в ноябре |
| `payments.total.month.12` | Подтверждено в декабре |
| `payments.total.value` | {count} · {sum} |
| `payments.bankNote` | Сайт не подключён к вашему банку и не видит ваши счета. Здесь только то, что прислал клиент: код, сумма и квитанция. |
| `payments.bankNote.short` | Скопируйте код, найдите перевод в банковском приложении и вернитесь сюда. |
| `payments.tabs.label` | Фильтр платежей |
| `payments.tab.review` | Ждут проверки |
| `payments.tab.unpaid` | Не оплачены |
| `payments.tab.done` | Подтверждённые |
| `payments.tab.rejected` | Отклонённые |
| `payments.list.review` | Квитанции на проверке |
| `payments.list.unpaid` | Консультации без оплаты |
| `payments.list.done` | Подтверждённые оплаты |
| `payments.list.rejected` | Отклонённые платежи |
| `payments.code` | Код |
| `payments.row.consultation` | {date} · {minutes} мин |
| `payments.row.receiptAt` | квитанция {date}, {time} |
| `payments.row.phone` | Код · {client} · {date} |
| `payments.match` | Сумма совпадает |
| `payments.diff.less` | Указано {amount} — меньше на {diff} |
| `payments.diff.more` | Указано {amount} — больше на {diff} |
| `payments.diff.short` | Указано {amount} |
| `payments.check.title` | Проверка платежа |
| `payments.check.code` | Код в назначении перевода |
| `payments.check.client` | Клиент |
| `payments.check.consultation` | Консультация |
| `payments.check.minutes` | Полных минут |
| `payments.check.minutesValue` | {minutes} × {price} |
| `payments.check.due` | К оплате |
| `payments.check.stated` | Клиент указал |
| `payments.check.statedValue` | {amount}, перевод {date} |
| `payments.check.comment` | Комментарий клиента |
| `payments.receipt.meta` | Квитанция от клиента · {size} |
| `payments.receipt.metaNoSize` | Квитанция от клиента |
| `payments.receipt.view` | Посмотреть квитанцию |
| `payments.receipt.name` | Квитанция |
| `payments.find.title` | Найдите в онлайн-банке перевод, где: |
| `payments.find.amount` | сумма — |
| `payments.find.code` | в назначении есть код |
| `payments.find.date` | дата — не раньше |
| `payments.confirm` | Деньги поступили — подтвердить |
| `payments.confirm.short` | Подтвердить |
| `payments.reject` | Платёж не найден |
| `payments.reject.short` | Не найден |
| `payments.confirm.note` | После подтверждения у {name} откроется запись на следующую консультацию. Сайт подготовит сообщение в WhatsApp — отправите его вы. |
| `payments.age.today` | консультация сегодня |
| `payments.age.one` | {count} день без оплаты |
| `payments.age.few` | {count} дня без оплаты |
| `payments.age.many` | {count} дней без оплаты |
| `payments.locked` | Запись закрыта |
| `payments.remind` | Напомнить в WhatsApp |
| `payments.markPaid` | Деньги пришли без квитанции — отметить оплату |
| `payments.reminder.title` | Напоминание клиенту |
| `payments.reminder.subtitle` | {client} · консультация {date} |
| `payments.reminder.send` | Отправить в WhatsApp |
| `payments.reminder.edit` | Изменить текст |
| `payments.reminder.save` | Сохранить текст |
| `payments.reminder.label` | Текст сообщения |
| `payments.reminder.note` | Пока консультация не оплачена, клиент не может записаться на следующую. |
| `payments.reason.not_received` | Перевод не поступил |
| `payments.reason.amount_mismatch` | Сумма не совпадает |
| `payments.reason.no_code` | В назначении нет кода |
| `payments.reason.other` | Другое |
| `payments.rejectDialog.subtitle` | {client} · код {code} · {amount} |
| `payments.rejectDialog.question` | Что не так? |
| `payments.rejectDialog.message` | Сообщение клиенту в WhatsApp |
| `payments.rejectDialog.note` | Запись на следующую консультацию у клиента останется закрытой, пока вы не подтвердите оплату. |
| `payments.rejectDialog.submit` | Отправить клиенту |
| `payments.rejectDialog.error` | Выберите, что не так, и напишите сообщение. |
| `payments.cancel` | Отмена |
| `payments.close` | Закрыть |
| `payments.paid.title` | Оплата подтверждена |
| `payments.paid.lead` | У {name} открылась запись на следующую консультацию. Отправьте сообщение в WhatsApp. |
| `payments.notFound.title` | Платёж отмечен: не найден |
| `payments.notFound.lead` | Клиент увидит причину на странице оплаты. Отправьте ему сообщение в WhatsApp. |
| `payments.messageLabel` | Сообщение |
| `payments.markDialog.title` | Отметить оплату без квитанции? |
| `payments.markDialog.text` | Отмечайте, только если нашли перевод в онлайн-банке. После этого у {name} откроется запись на следующую консультацию. |
| `payments.markDialog.submit` | Отметить оплату |
| `payments.done.confirmedAt` | подтверждено {date} |
| `payments.done.noReceipt` | без квитанции |
| `payments.done.chip` | Оплачено |
| `payments.empty.review` | Новых квитанций нет |
| `payments.empty.unpaid` | Все консультации оплачены |
| `payments.empty.done` | Подтверждённых оплат пока нет |
| `payments.empty.rejected` | Отклонённых платежей нет |
| `payments.missing` | Этот платёж не найден. |
| `payments.message.remind` | Здравствуйте, {name}! Напоминаю об оплате консультации {date}: {amount}, код платежа {code}. После перевода загрузите квитанцию на сайте — и запись на следующую консультацию снова откроется. Страница оплаты: {payUrl} |
| `payments.message.reject` | Здравствуйте, {name}! Я не нашёл ваш перевод с кодом {code}. Проверьте, пожалуйста, что перевод прошёл и в назначении указан код, и загрузите квитанцию ещё раз. Страница оплаты: {payUrl} |
| `payments.message.paid` | Здравствуйте, {name}! Оплату консультации {date} получил, спасибо. Записаться на следующую консультацию можно здесь: {bookUrl} |

## `src/lib/features/room/i18n/ky.json` — 89

| Ключ | По-русски |
|---|---|
| `room.code.title` | Вход на консультацию |
| `room.code.lead` | Введите код из сообщения в WhatsApp. |
| `room.code.legend` | Код входа · {n} цифры |
| `room.code.wrong` | Код не подходит. Проверьте сообщение в WhatsApp и введите код ещё раз. |
| `room.code.submit` | Войти на консультацию |
| `room.code.hint` | Код пришёл в WhatsApp вместе со ссылкой на эту страницу. |
| `room.code.noCode` | Не нашли код? Написать юристу в WhatsApp |
| `room.when.today` | Сегодня, {time} |
| `room.when.tomorrow` | Завтра, {time} |
| `room.when.date` | {date}, {time} |
| `room.when.tz` | (время Бишкека) |
| `room.duration.one` | {count} минута |
| `room.duration.few` | {count} минуты |
| `room.duration.many` | {count} минут |
| `room.lawyer` | юрист {name} |
| `room.timer.label` | Прошло {elapsed} из {total} |
| `room.timer.cost` | Сейчас: {amount} |
| `room.role.client` | Клиент · {phone} |
| `room.video.label` | Видеосвязь |
| `room.video.joining` | Подключаем видео… |
| `room.video.notConnected` | Видеосервис ещё не подключён. Таймер, документ и законы работают. |
| `room.video.failed` | Не удалось подключить видео. Попробуйте ещё раз или выберите другую связь. |
| `room.video.retry` | Попробовать ещё раз |
| `room.video.whatsapp` | Юрист продолжит разговор в WhatsApp. Таймер и документ остаются здесь. |
| `room.video.waitOther` | Ждём, когда {name} подключится к видео. |
| `room.video.audioOnly` | Только звук: камеры выключены. |
| `room.video.unmute` | Включить звук |
| `room.video.openWhatsapp` | Открыть WhatsApp |
| `room.suggest.title.one` | Видео тормозит уже {seconds} секунду |
| `room.suggest.title.few` | Видео тормозит уже {seconds} секунды |
| `room.suggest.title.many` | Видео тормозит уже {seconds} секунд |
| `room.suggest.text` | Перейти на звук? Разговор станет устойчивее, документ останется открытым. |
| `room.suggest.audio` | Перейти на звук |
| `room.suggest.wait` | Подождать |
| `room.tabs.label` | Разделы консультации |
| `room.doc.frame` | Google Документ: {topic} |
| `room.doc.newTab` | Открыть в новой вкладке |
| `room.doc.waitLawyer` | Юрист добавит документ во время консультации. |
| `room.doc.add.label` | Ссылка на Google Документ |
| `room.doc.add.hint` | Документ откроется у вас и у клиента. Его можно редактировать вдвоём. |
| `room.doc.add.submit` | Добавить документ |
| `room.law.error.link` | Нужна ссылка на акт из базы Минюста: cbd.minjust.gov.kg/… |
| `room.law.remove` | Убрать «{title}» |
| `room.law.untitled` | Акт из базы Минюста |
| `room.law.emptyLawyer` | Законов пока нет. Вставьте ссылку — у клиента появится карточка «Открыть». |
| `room.law.emptyClient` | Здесь появятся законы, которые откроет юрист. |
| `room.end.title` | Завершить консультацию? |
| `room.end.text` | Видеозвонок закончится. |
| `room.end.textDoc` | Видеозвонок закончится. Документ «{topic}» сохранится в личном кабинете. |
| `room.end.left` | Осталось {left} из {total}. |
| `room.end.no` | Нет, продолжить консультацию |
| `room.end.yes` | Да, завершить |
| `room.wait.cameraOff` | Камера выключена |
| `room.wait.micOff` | Микрофон выключен |
| `room.wait.denied` | Нет доступа к камере и микрофону. Разрешите их в настройках браузера и обновите страницу. |
| `room.wait.check` | Проверить камеру и звук |
| `room.lawyer.starting` | Входим в комнату… |
| `room.lawyer.clientWaiting` | Клиент ждёт |
| `room.lawyer.clientNotYet` | Клиент ещё не вошёл |
| `room.channel.video` | Видео на сайте · {provider} |
| `room.channel.video_backup` | Запасной видеосервис · {provider} |
| `room.channel.audio` | Только звук |
| `room.channel.whatsapp` | Звонок в WhatsApp |
| `room.connection.button` | Связь |
| `room.connection.now` | Сейчас |
| `room.connection.audio.hint` | Камеры выключатся, разговор продолжится. Помогает при слабом интернете. |
| `room.connection.backup.hint` | Видео переподключится через другой сервис. Займёт несколько секунд. |
| `room.connection.video.title` | Вернуться к видео · {provider} |
| `room.connection.video.hint` | Камеры снова включатся. |
| `room.connection.whatsapp.title` | Продолжить в WhatsApp |
| `room.connection.whatsapp.hint` | Позвоните клиенту в WhatsApp. Таймер и документ остаются на сайте. |
| `room.connection.note` | Клиент увидит сообщение о переключении — ему ничего нажимать не нужно. |
| `room.switched.audio.title` | Юрист переключил связь на звук |
| `room.switched.audio.text` | Видео выключено, чтобы разговор не прерывался. Вас слышно, документ сохраняется. Ничего нажимать не нужно. |
| `room.switched.video_backup.title` | Юрист переключил видео на запасной сервис |
| `room.switched.video_backup.text` | Видео переподключится через несколько секунд. Ничего нажимать не нужно. |
| `room.switched.video.title` | Юрист снова включил видео |
| `room.switched.video.text` | Ничего нажимать не нужно. |
| `room.whatsapp.title` | Продолжим в WhatsApp |
| `room.whatsapp.text` | Связь на сайте слишком слабая. {name} позвонит вам в WhatsApp в течение минуты на номер {phone}. |
| `room.whatsapp.timer` | Время консультации считается дальше: {elapsed} из {total}. |
| `room.whatsapp.keep` | Не закрывайте эту страницу — документ остаётся открытым, его можно дописывать во время звонка. |
| `room.whatsapp.ok` | Понятно, жду звонка |
| `room.whatsapp.write` | Открыть WhatsApp и написать юристу |
| `room.cancelled.title` | Консультация отменена |
| `room.cancelled.text` | Консультация {date} в {time} отменена юристом. |
| `room.cancelled.reason` | Причина: {reason} |
| `room.cancelled.book` | Записаться на другое время |
| `room.tabs.laws` | Законы |

## `src/lib/features/schedule/i18n/ky.json` — 48

| Ключ | По-русски |
|---|---|
| `settings.tab.schedule` | Расписание |
| `schedule.hours.title` | Часы приёма |
| `schedule.hours.lead` | В эти часы клиенты могут записаться сами на странице записи. Время Бишкека. |
| `schedule.dayOn` | {day}: приём включён |
| `schedule.dayOff` | {day}: приём выключен |
| `schedule.closed` | Выходной — запись закрыта |
| `schedule.removeInterval` | Удалить промежуток {range} |
| `schedule.addInterval` | Промежуток |
| `schedule.addIntervalFor` | Добавить промежуток: {day} |
| `schedule.from` | С |
| `schedule.to` | До |
| `schedule.rules.title` | Как записываются клиенты |
| `schedule.rules.length` | Длительность консультации |
| `schedule.rules.lengthHint` | Сами вы можете создать консультацию любой длины в разделе «Консультации». |
| `schedule.rules.break` | Перерыв между консультациями |
| `schedule.rules.noBreak` | Без перерыва |
| `schedule.rules.before` | Записаться можно не позже чем за |
| `schedule.rules.hours.one` | час до начала |
| `schedule.rules.hours.few` | часа до начала |
| `schedule.rules.hours.many` | часов до начала |
| `schedule.rules.ahead` | Запись открыта вперёд на |
| `schedule.rules.days.one` | день |
| `schedule.rules.days.few` | дня |
| `schedule.rules.days.many` | дней |
| `schedule.off.title` | Выходные и отпуск |
| `schedule.off.lead` | В эти дни запись закрыта, даже если они попадают в часы приёма. Уже созданные консультации не отменяются. |
| `schedule.off.empty` | Выходных и отпусков пока нет. |
| `schedule.off.remove` | Удалить |
| `schedule.off.add` | Добавить день или период |
| `schedule.off.starts` | Первый день |
| `schedule.off.ends` | Последний день |
| `schedule.off.name` | Название |
| `schedule.off.namePlaceholder` | Например, «Отпуск» |
| `schedule.preview.title` | Так клиент увидит ближайшие дни |
| `schedule.preview.lead` | {length} минут + {pause} минут перерыва. Зачёркнутое время уже занято. |
| `schedule.preview.leadNoBreak` | {length} минут, без перерыва. Зачёркнутое время уже занято. |
| `schedule.preview.empty` | Свободного времени в ближайшие дни нет — проверьте часы приёма и выходные. |
| `schedule.preview.taken` | {time}, занято |
| `schedule.save` | Сохранить расписание |
| `schedule.saveHint` | Изменения сразу видны на странице записи. Уже записанных клиентов они не затрагивают. |
| `schedule.saved` | Расписание сохранено. Клиенты уже видят новое время. |
| `schedule.error.invalid` | Не получилось прочитать расписание. Обновите страницу и попробуйте ещё раз. |
| `schedule.error.hours` | Проверьте часы приёма: «до» должно быть позже, чем «с». |
| `schedule.error.overlap` | Промежутки в один день не должны пересекаться. |
| `schedule.error.noHours` | В рабочий день нужен хотя бы один промежуток — или выключите этот день. |
| `schedule.error.hoursBefore` | «Не позже чем за» — от 0 до {max} часов. |
| `schedule.error.daysAhead` | «Запись открыта вперёд» — от 1 до {max} дней. |
| `schedule.error.dayOff` | Проверьте выходные: последний день не может быть раньше первого. |

## `src/lib/features/transcript/i18n/ky.json` — 58

| Ключ | По-русски |
|---|---|
| `transcript.title` | Расшифровка |
| `transcript.state.off` | выключена |
| `transcript.state.paused` | на паузе |
| `transcript.off.title` | Расшифровка выключена |
| `transcript.off.text` | Разговор никуда не передаётся. Конспект соберётся по заявке и документу. |
| `transcript.off.turnOn` | Включить расшифровку |
| `transcript.off.note` | Клиент увидит пометку «Идёт расшифровка», как только вы её включите. |
| `transcript.off.noConsent` | Клиент не дал согласие на субтитры и расшифровку, поэтому включить её нельзя. |
| `transcript.off.noDaily` | Расшифровка работает только в видеозвонке сайта (Daily), в том числе в режиме «только звук». |
| `transcript.on.badge` | Пишет ИИ, вживую |
| `transcript.on.text` | Записывать ничего не нужно — текст разговора появляется здесь сам. |
| `transcript.on.empty` | Пока ничего не сказано. |
| `transcript.on.starting` | Расшифровка запускается… |
| `transcript.pause` | Пауза |
| `transcript.turnOff` | Выключить |
| `transcript.resume` | Продолжить |
| `transcript.paused.text` | На паузе с {time}. То, что говорится сейчас, не записывается. |
| `transcript.speaker.lawyer` | Юрист |
| `transcript.speaker.client` | Клиент |
| `transcript.list` | Текст разговора |
| `transcript.client.on` | Идёт расшифровка |
| `transcript.client.onText` | Текст разговора нужен для конспекта после консультации. Звук и видео не записываются. |
| `transcript.client.paused` | Расшифровка на паузе |
| `transcript.client.pausedText` | Сейчас ничего не записывается. |
| `transcript.client.captionsOn` | Субтитры: вкл |
| `transcript.client.captionsOff` | Субтитры: выкл |
| `transcript.client.captions` | Субтитры |
| `transcript.consent.title` | Субтитры и расшифровка |
| `transcript.consent.lead` | Юрист может включить расшифровку разговора: вы увидите субтитры, а текст нужен для конспекта. Звук и видео не записываются. |
| `transcript.consent.agree` | Согласен(на) |
| `transcript.consent.skip` | Если не соглашаться, консультация пройдёт как обычно, без расшифровки. |
| `transcript.consent.done` | Спасибо. Расшифровка включится, только если её включит юрист. |
| `transcript.settings.title` | Расшифровка разговора |
| `transcript.settings.lead` | Встроенная расшифровка видеозвонка (Daily). Платится только за минуты, когда она включена. |
| `transcript.settings.toggle` | Предлагать расшифровку в комнате |
| `transcript.settings.toggleHint` | Пока выключено, в комнате нет ни кнопки «Расшифровка», ни согласия для клиента. |
| `transcript.settings.start` | Как начинать консультацию |
| `transcript.settings.off` | Расшифровка выключена |
| `transcript.settings.offHint` | включаю сам, когда нужно |
| `transcript.settings.on` | Расшифровка включена сразу |
| `transcript.settings.onHint` | могу выключить или поставить на паузу |
| `transcript.settings.consentNote` | Если клиент не дал согласие на субтитры и расшифровку, для него она не включается совсем. |
| `transcript.settings.save` | Сохранить |
| `transcript.settings.saved` | Сохранено. |
| `transcript.on.textNotes` | Записывать ничего не нужно — даты, суммы и договорённости помечаются сами. |
| `transcript.mark.date` | Дата |
| `transcript.mark.amount` | Сумма |
| `transcript.mark.agreed` | Договорились |
| `transcript.facts.title` | Факты из разговора |
| `transcript.facts.badge` | ИИ |
| `transcript.facts.check` | Проверяйте: ИИ может ошибиться. |
| `transcript.subtitles.title` | Что говорится |
| `transcript.subtitles.translation` | Перевод субтитров |
| `transcript.subtitles.none` | Без перевода |
| `transcript.subtitles.ky` | Кыргызча |
| `transcript.subtitles.off` | Расшифровка сейчас выключена. Субтитры появятся, когда юрист её включит. |
| `transcript.tab.transcript` | Расшифровка |
| `transcript.tab.subtitles` | Субтитры |

## `src/lib/i18n/common.ky.json` — 142

| Ключ | По-русски |
|---|---|
| `nav.how` | Как это работает |
| `nav.login` | Войти |
| `nav.main` | Главное меню |
| `legal.agreement` | Соглашение |
| `legal.privacy` | Политика конфиденциальности |
| `legal.draft` | Черновик — на проверку юристу |
| `legal.documents` | Документы |
| `cta.book` | Записаться на консультацию |
| `cookies.notice.text` | Сайт использует только необходимые cookies: для входа и языка. |
| `cookies.notice.more` | Подробнее |
| `cookies.notice.ok` | Понятно |
| `cookies.notice.choiceText` | Сайт использует необходимые cookies для входа и языка. Другие cookies — только с вашего согласия. |
| `cookies.notice.accept` | Принять |
| `cookies.notice.decline` | Отказаться |
| `cookies.table.name` | Название |
| `cookies.table.purpose` | Зачем |
| `cookies.table.duration` | Срок |
| `cookies.table.category` | Категория |
| `cookies.category.necessary` | Необходимые |
| `cookies.category.analytics` | Аналитика |
| `pages.kyMissing` | Эта страница пока только на русском языке. |
| `ai.unavailable` | Помощник сейчас недоступен |
| `error.notFound` | Страница не найдена |
| `error.generic` | Что-то пошло не так. Попробуйте ещё раз. |
| `error.toHome` | На главную |
| `ui.close` | Закрыть окно |
| `ui.cancel` | Отмена |
| `ui.copied` | Скопировано |
| `ui.password.show` | Показать пароль |
| `ui.password.hide` | Скрыть пароль |
| `ui.code.digit` | Цифра {n} из {total} |
| `ui.upload.drop` | Перетащите файл сюда или |
| `ui.upload.choose` | выберите на компьютере |
| `ui.upload.remove` | Удалить файл |
| `ai.label.prepared` | Подготовил ИИ — нужна ваша проверка |
| `ai.label.review` | Проверка ИИ |
| `ai.label.translated` | Перевод ИИ |
| `ai.label.receipt` | Чек проверил ИИ |
| `ai.label.summary` | Конспект составил ИИ · юрист проверил |
| `requisites.title` | Реквизиты |
| `requisites.recipient` | Получатель |
| `requisites.bankAccount` | Банк и номер счёта |
| `requisites.purpose.title` | Назначение перевода |
| `requisites.phone` | Перевод по номеру телефона |
| `requisites.code` | Ваш код платежа — укажите его в назначении перевода |
| `requisites.codeHint` | По этому коду адвокат узнает, что оплатили именно вы. |
| `stepUp.title` | Подтвердите действие |
| `stepUp.text` | Откройте Google Authenticator на телефоне и введите 6 цифр под «{site.name}». |
| `stepUp.label` | Введите 6 цифр из приложения |
| `stepUp.confirm` | Подтвердить |
| `how.title` | Как проходит консультация |
| `how.step1.title` | Опишите проблему и выберите время |
| `how.step1.text` | Коротко, до {max} символов. Время — по Бишкеку. |
| `how.step2.title` | Встреча онлайн |
| `how.step2.text` | Видео и общий документ: юрист объясняет, вы вместе пишете текст. |
| `how.step3.title` | Оплата после консультации |
| `how.step3.text` | {price} {currency} за каждую полную минуту. Квитанцию загружаете на сайте. |
| `price.line` | {price} {currency} за каждую полную минуту · оплата после консультации |
| `roomCode.hint` | Уже записаны и пришла ссылка в WhatsApp? Откройте её и введите код — вход на консультацию без пароля. |
| `contacts.title` | Контакты |
| `contacts.whatsapp` | WhatsApp: |
| `contacts.email` | Почта: |
| `db.error.BOOKING_LOCKED` | Запись откроется после оплаты прошлой консультации. |
| `db.error.SLOT_TAKEN` | Это время только что заняли — выберите другое. |
| `db.error.OUTSIDE_SCHEDULE` | В это время юрист не принимает. |
| `db.error.DAY_OFF` | В этот день юрист не принимает. |
| `db.error.TOO_SOON` | Записаться можно не позже чем за {hours} ч до начала. |
| `db.error.TOO_FAR` | Записаться можно не дальше чем на {days} дн. вперёд. |
| `db.error.PROBLEM_REQUIRED` | Опишите проблему. |
| `db.error.PROBLEM_TOO_LONG` | Описание длиннее {max} символов — сократите его. |
| `db.error.AGREEMENT_REQUIRED` | Подтвердите, что согласны с соглашением. |
| `db.error.NOT_FOUND` | Не нашли такую консультацию. Проверьте ссылку. |
| `db.error.LOCKED` | Слишком много попыток. Попробуйте снова после {until}. |
| `db.error.WRONG_CODE` | Код не подходит. Осталось попыток: {attemptsLeft}. |
| `db.error.ALREADY_SUBMITTED` | Квитанция уже отправлена — юрист её проверит. |
| `db.error.RECEIPT_REQUIRED` | Загрузите файл квитанции. |
| `db.error.AMOUNT_REQUIRED` | Укажите сумму перевода. |
| `db.error.BAD_TRANSFER_DATE` | Проверьте дату перевода: не раньше дня консультации и не позже сегодня. |
| `db.error.NOT_PENDING` | Этот платёж уже обработан. |
| `db.error.CANNOT_MARK_PAID` | Этот платёж уже отмечен оплаченным. |
| `db.error.FORBIDDEN` | Нет доступа. Войдите с кодом из приложения. |
| `db.error.NOT_LIVE` | Консультация сейчас не идёт. |
| `db.error.CANNOT_START` | Эту консультацию нельзя начать. |
| `db.error.CANNOT_CANCEL` | Эту консультацию уже нельзя отменить. |
| `db.error.APPEND_ONLY` | Журнал нельзя изменить. |
| `db.error.EMAIL_TAKEN` | Кабинет с этой почтой уже есть. Войдите или восстановите пароль. |
| `db.error.WHATSAPP_TAKEN` | Кабинет с этим номером WhatsApp уже есть. Войдите в него. |
| `db.error.WRONG_PASSWORD` | Неверная почта или пароль. Осталось попыток: {attemptsLeft}. |
| `db.error.CODE_EXPIRED` | Код больше не действует. Войдите ещё раз — мы пришлём новый. |
| `db.error.TOO_OFTEN` | Новый код можно запросить чуть позже. |
| `db.error.LINK_INVALID` | Ссылка устарела или уже использована. Запросите новую. |
| `db.error.WRONG_STATE` | Сначала отметьте конспект как проверенный. |
| `db.error.ALREADY_SENT` | Конспект уже отправлен клиенту — его нельзя изменить. |
| `db.error.SETTINGS_MISSING` | Настройки кабинета ещё не сохранены. |
| `db.error.REQUISITES_MISSING` | Сначала укажите реквизиты в настройках. |
| `db.error.BAD_INPUT` | Проверьте введённые данные. |
| `db.error.INVALID_DATA` | Данные не прошли проверку — исправьте выделенные поля. |
| `db.error.UNAVAILABLE` | База данных сейчас недоступна. Попробуйте через минуту. |
| `status.today` | Сегодня |
| `status.soon` | Предстоит |
| `status.done` | Завершена |
| `weekday.short.1` | Пн |
| `weekday.long.1` | Понедельник |
| `weekday.short.2` | Вт |
| `weekday.long.2` | Вторник |
| `weekday.short.3` | Ср |
| `weekday.long.3` | Среда |
| `weekday.short.4` | Чт |
| `weekday.long.4` | Четверг |
| `weekday.short.5` | Пт |
| `weekday.long.5` | Пятница |
| `weekday.short.6` | Сб |
| `weekday.long.6` | Суббота |
| `weekday.short.7` | Вс |
| `weekday.long.7` | Воскресенье |
| `docs.title` | Загрузите фото документов заранее |
| `docs.lead` | Юрист посмотрит их до консультации. Загружено: {count} |
| `docs.label` | Фото или файлы документов |
| `docs.hint` | JPG, PNG или PDF, до {mb} МБ, не больше {max} файлов |
| `docs.uploading` | загружается… |
| `docs.error.empty` | Файл пустой — выберите другой |
| `docs.error.tooBig` | Файл больше {mb} МБ — сожмите фото или разделите файл |
| `docs.error.type` | Подходят только JPG, PNG и PDF |
| `docs.error.broken` | Файл не открывается — сфотографируйте документ ещё раз |
| `docs.error.tooMany` | Можно загрузить не больше {max} файлов |
| `docs.error.tooOften` | Слишком много загрузок за сутки — попробуйте завтра |
| `docs.error.unavailable` | Не получилось — попробуйте ещё раз чуть позже |
| `db.error.CANNOT_MOVE` | Эту консультацию уже нельзя перенести. |
| `call.media.blocked.title` | Нет доступа к камере или микрофону |
| `call.media.blocked.text` | Нажмите на значок слева от адреса сайта, разрешите камеру и микрофон и обновите страницу. Если в настройках всё разрешено, проверьте, что браузеру разрешена камера в настройках компьютера. |
| `call.media.busy.title` | Камера или микрофон заняты |
| `call.media.busy.text` | Их сейчас использует другая программа или другая вкладка (Zoom, WhatsApp, ещё одна вкладка с сайтом). Закройте её и обновите страницу. |
| `call.media.missing.title` | Камера или микрофон не найдены |
| `call.media.missing.text` | Проверьте, что камера и микрофон подключены, и обновите страницу. |
| `call.media.other.title` | Камера или микрофон не включились |
| `call.media.other.text` | Обновите страницу. Если не поможет — перезапустите браузер. |
| `db.error.NO_CONSENT` | Клиент не дал согласие на субтитры и расшифровку. |
| `db.error.TRANSCRIPTION_OFF` | Расшифровка сейчас выключена. |
| `db.error.BAD_STATE` | Не получилось — обновите страницу. |
| `db.error.SPEECH_FAILED` | Сервис расшифровки не ответил. Консультация идёт дальше, попробуйте ещё раз. |
| `db.error.NOT_ENDED` | Итоги можно подготовить только после завершения консультации. |
| `ui.save` | Сохранить |

## `src/lib/server/email-templates/i18n/ky.json` — 34

| Ключ | По-русски |
|---|---|
| `mail.fromName` | Правовая защита · сайт консультаций |
| `mail.loginCode.title` | Код для входа: {code} |
| `mail.loginCode.lead` | Здравствуйте, {name}! Ваш код для входа в личный кабинет: |
| `mail.loginCode.validity` | Код действует {minutes} минут. Введите его на странице входа — это второй шаг после пароля. |
| `mail.loginCode.warning` | Никому не сообщайте код: юрист и сайт никогда его не спрашивают. |
| `mail.loginCode.footer` | Если вы не входили на сайт, удалите это письмо: без кода в кабинет не войти. И лучше смените пароль. |
| `mail.signupCode.title` | Код подтверждения почты: {code} |
| `mail.signupCode.lead` | Здравствуйте, {name}! Чтобы создать личный кабинет, введите этот код: |
| `mail.signupCode.validity` | Код действует {minutes} минут. |
| `mail.signupCode.footer` | Если вы не создавали кабинет, просто удалите это письмо. |
| `mail.reset.title` | Новый пароль для личного кабинета |
| `mail.reset.lead` | Здравствуйте, {name}! Вы попросили сменить пароль от личного кабинета. |
| `mail.reset.button` | Придумать новый пароль |
| `mail.reset.validity` | Ссылка действует {hours} час и только один раз. |
| `mail.reset.footer` | Не просили сменить пароль? Просто удалите письмо — пароль останется прежним. |
| `mail.lawyerReset.title` | Новый пароль для кабинета юриста |
| `mail.lawyerReset.lead` | Вы попросили сменить пароль от кабинета юриста. |
| `mail.receipt.title` | Оплата {amount} · код {code} · {client} |
| `mail.receipt.lead` | Клиент загрузил квитанцию об оплате консультации. |
| `mail.receipt.code` | Код платежа |
| `mail.receipt.client` | Клиент |
| `mail.receipt.consultation` | Консультация |
| `mail.receipt.minutes` | Полных минут |
| `mail.receipt.minutesValue` | {minutes} × {price} |
| `mail.receipt.amount` | К оплате / указано клиентом |
| `mail.receipt.match` | совпадает |
| `mail.receipt.mismatch` | не совпадает — проверьте |
| `mail.receipt.date` | Дата перевода |
| `mail.receipt.comment` | Комментарий клиента |
| `mail.receipt.noComment` | — |
| `mail.receipt.attached` | {size} · во вложении |
| `mail.receipt.confirm` | Подтвердить оплату |
| `mail.receipt.open` | Открыть в кабинете |
| `mail.receipt.footer` | Пока оплата не подтверждена, клиент не может записаться на следующую консультацию. После подтверждения запись откроется автоматически. |
