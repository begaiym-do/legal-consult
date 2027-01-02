// Можно править: числа и сроки бизнеса (цена минуты, лимиты, сроки).
// Нельзя: менять названия ключей, писать формулы или код. Цену минуты меняйте только вместе с новой версией соглашения.

export default {
  // Цена одной полной минуты консультации, сом
  pricePerMinute: 100,
  // Валюта, как она пишется в тексте
  currency: 'сом',
  // Максимальная длина описания проблемы без ИИ, символов
  problemMaxLength: 300,
  // Полный рассказ клиента с ИИ-помощником при записи, символов
  storyMaxLength: 3000,
  // Фото и файлы документов до консультации: сколько файлов и сколько мегабайт в одном
  documentsMaxFiles: 10,
  documentMaxMb: 25,
  // Полный рассказ клиента при записи с ИИ, символов
  intakeMaxLength: 3000,
  // Код комнаты: цифр, попыток до паузы, пауза в минутах
  roomCodeDigits: 4,
  roomCodeAttempts: 5,
  roomCodeLockMinutes: 15,
  // Код платежа: цифр
  paymentCodeDigits: 6,
  // Квитанция об оплате: мегабайт в файле, символов в комментарии клиента, самая большая сумма перевода, сом
  receiptMaxMb: 10,
  receiptCommentMaxLength: 300,
  transferMaxAmount: 1000000,
  // Платежи: самое длинное сообщение клиенту в WhatsApp (напоминание, «Платёж не найден»)
  paymentMessageMaxLength: 500,
  // Код из письма при входе клиента
  emailCodeDigits: 6,
  emailCodeMinutes: 10,
  emailCodeAttempts: 3,
  emailCodeResendSeconds: 60,
  // Код из Google Authenticator у юриста, цифр (так устроено приложение, не менять)
  authenticatorDigits: 6,
  // Пароль клиента: ошибок до паузы и пауза в минутах
  passwordAttempts: 5,
  passwordLockMinutes: 15,
  passwordMinLength: 8,
  // Ссылка «Забыли пароль» действует, часов
  passwordResetHours: 1,
  // Длительности консультации, минут
  durations: [30, 60, 90],
  // Расписание по умолчанию (юрист меняет его в кабинете)
  schedule: {
    slotMinutes: 60,
    breakMinutes: 30,
    minHoursBefore: 3,
    daysAhead: 14
  },
  // Что юрист может выбрать в Настройки → Расписание: перерыв, минут («без перерыва» есть всегда);
  // предел «не позже чем за», часов; предел «запись открыта вперёд», дней; промежутков приёма в один день
  scheduleChoices: {
    breaks: [15, 30],
    maxHoursBefore: 168,
    maxDaysAhead: 365,
    maxIntervalsPerDay: 6
  },
  // Сроки хранения по умолчанию, дней (юрист меняет их в Настройки → ИИ)
  retentionDays: {
    transcriptAfterSummary: 30,
    aiUsageLog: 365
  },
  // Связь по умолчанию (юрист меняет её в Настройки → Связь): основной и запасной видеосервис,
  // как проводим (video — видео, audio — только звук, whatsapp — звонок в WhatsApp),
  // подсказка «перейти на звук» через сколько секунд плохой связи, предлагать ли WhatsApp
  connection: {
    videoProvider: 'daily',
    backupProvider: 'whereby',
    defaultChannel: 'video',
    // Запасной способ в меню «Связь»: 'audio' (только звук), 'video_backup' (другой видеосервис) или 'whatsapp'
    backupChannel: 'audio',
    suggestAudio: true,
    suggestAudioAfterSeconds: 30,
    offerWhatsapp: true
  },
  // Часовой пояс сайта
  timeZone: 'Asia/Bishkek',
  // Код страны для номера WhatsApp (Кыргызстан). Не менять.
  phoneCountryCode: '+996'
};

// Пример адреса в полях почты и в ошибке «Проверьте почту»
export const emailExample = 'name@example.com';
