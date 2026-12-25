// Owner-editable config files: they load, start with a hint, and values have the right types.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { read } from './files.js';

const isText = (v) => typeof v === 'string';
const isPositive = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;

/** Load a config file; on a syntax error report the line. */
async function load(root, rel, report) {
  const file = path.join(root, rel);
  try {
    return (await import(pathToFileURL(file).href)).default;
  } catch (err) {
    const line = Number(String(err.stack).match(new RegExp(`${path.basename(rel)}:(\\d+)`))?.[1]) || undefined;
    report.error(file, line, `файл не читается — ошибка в записи (запятая, кавычка или скобка): ${err.message}`);
    return null;
  }
}

export async function checkConfig(root, ctx) {
  const { report, ruKeys, i18nFailed } = ctx;
  const site = await load(root, 'src/config/site.js', report);
  const features = await load(root, 'src/config/features.js', report);
  const business = await load(root, 'src/config/business.js', report);
  const f = (rel) => path.join(root, rel);

  if (site) {
    for (const key of ['name', 'tagline']) {
      if (!site[key] || !isText(site[key].ru) || !isText(site[key].ky)) report.error(f('src/config/site.js'), undefined, `${key}: нужны тексты ru и ky в кавычках`);
    }
    if (!isText(site.whatsapp) || (site.whatsapp && !/^\+996\d{9}$/.test(site.whatsapp))) {
      report.error(f('src/config/site.js'), undefined, "whatsapp: номер в виде '+996XXXXXXXXX' без пробелов или пустые кавычки ''");
    }
    if (!isText(site.email) || (site.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(site.email))) {
      report.error(f('src/config/site.js'), undefined, "email: адрес почты в кавычках или пустые кавычки ''");
    }
    for (const list of ['menu', 'footer']) {
      if (!Array.isArray(site[list])) {
        report.error(f('src/config/site.js'), undefined, `${list}: должен быть список в квадратных скобках [ ]`);
        continue;
      }
      for (const item of site[list]) {
        if (!isText(item.label) || (!i18nFailed && !ruKeys.has(item.label))) report.error(f('src/config/site.js'), undefined, `${list}: надписи «${item.label}» нет в файлах i18n`);
        if (!isText(item.href) || !/^\/|^https?:\/\//.test(item.href)) report.error(f('src/config/site.js'), undefined, `${list}: адрес «${item.href}» должен начинаться с / или https://`);
      }
    }
  }

  if (features) {
    for (const [key, value] of Object.entries(features)) {
      if (typeof value !== 'boolean') report.error(f('src/config/features.js'), undefined, `${key}: только true или false`);
    }
  }

  if (business) {
    const file = f('src/config/business.js');
    for (const [key, value] of Object.entries(business)) {
      if (['currency', 'timeZone', 'phoneCountryCode'].includes(key)) {
        if (!isText(value) || !value) report.error(file, undefined, `${key}: нужен текст в кавычках`);
      } else if (key === 'connection') {
        checkConnection(value, file, report);
      } else if (key === 'durations') {
        if (!Array.isArray(value) || !value.every(isPositive)) report.error(file, undefined, 'durations: список чисел больше нуля, например [30, 60, 90]');
      } else if (value && typeof value === 'object') {
        for (const [sub, v] of Object.entries(value)) {
          const ok = Array.isArray(v) ? v.length > 0 && v.every(isPositive) : isPositive(v);
          if (!ok) report.error(file, undefined, `${key}.${sub}: нужно число больше нуля (или список таких чисел, например [15, 30])`);
        }
      } else if (!isPositive(value)) {
        report.error(file, undefined, `${key}: нужно число больше нуля (без кавычек)`);
      }
    }
  }
}

/** business.connection: which video services and how a consultation is held by default. */
function checkConnection(c, file, report) {
  const providers = ['daily', 'whereby'];
  const channels = ['video', 'video_backup', 'audio', 'whatsapp'];
  if (!c || typeof c !== 'object') return report.error(file, undefined, 'connection: нужен блок в фигурных скобках { }');
  if (!providers.includes(c.videoProvider)) report.error(file, undefined, "connection.videoProvider: 'daily' или 'whereby'");
  if (!providers.includes(c.backupProvider)) report.error(file, undefined, "connection.backupProvider: 'daily' или 'whereby'");
  if (!channels.includes(c.defaultChannel)) report.error(file, undefined, "connection.defaultChannel: 'video', 'video_backup', 'audio' или 'whatsapp'");
  if (!['audio', 'video_backup', 'whatsapp'].includes(c.backupChannel)) report.error(file, undefined, "connection.backupChannel: 'audio', 'video_backup' или 'whatsapp'");
  for (const k of ['suggestAudio', 'offerWhatsapp']) {
    if (typeof c[k] !== 'boolean') report.error(file, undefined, `connection.${k}: только true или false`);
  }
  if (!isPositive(c.suggestAudioAfterSeconds)) report.error(file, undefined, 'connection.suggestAudioAfterSeconds: нужно число больше нуля');
}

/** Every owner-editable code file starts with a «Можно править: …» hint (spec 5.5). */
export function checkHints(root, report) {
  for (const rel of ['src/config/site.js', 'src/config/features.js', 'src/config/business.js', 'src/styles/tokens.css']) {
    const first = read(path.join(root, rel)).split('\n')[0];
    if (!/Можно править/.test(first)) report.error(path.join(root, rel), 1, 'первая строка должна быть подсказкой «Можно править: …, нельзя: …»');
  }
}
