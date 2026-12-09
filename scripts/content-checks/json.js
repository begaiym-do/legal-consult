// i18n JSON files: readable, have "_help", no repeated keys, every ru key has a ky pair (or TODO-KY).
import path from 'node:path';
import { walk, read, exists } from './files.js';
import { lineOf } from './report.js';

/** Parse JSON; on failure explain in plain Russian where the mistake is. */
export function parseJson(file, text, report) {
  try {
    return JSON.parse(text);
  } catch (err) {
    const pos = Number(String(err.message).match(/position (\d+)/)?.[1] ?? NaN);
    if (Number.isNaN(pos)) {
      report.error(file, undefined, `файл не читается (ошибка в записи JSON): ${err.message}`);
      return null;
    }
    let prev = pos - 1;
    while (prev >= 0 && /\s/.test(text[prev])) prev--;
    const prevLine = lineOf(text, Math.max(prev, 0) + 1);
    const msg = String(err.message);
    if (/Expected ',' or/.test(msg)) {
      report.error(file, prevLine, 'не хватает запятой в конце строки');
    } else if (/double-quoted property name/.test(msg) && text[prev] === ',') {
      report.error(file, prevLine, 'лишняя запятая в конце строки (после последней строки запятая не нужна)');
    } else if (/Bad control character|Unterminated string/.test(msg)) {
      report.error(file, lineOf(text, pos), 'не закрыта кавычка или в тексте перенос строки (вместо переноса пишите \\n)');
    } else {
      report.error(file, lineOf(text, pos), 'ошибка в записи: проверьте кавычки, запятые и скобки рядом с этим местом');
    }
    return null;
  }
}

function duplicateKeys(file, text, report) {
  const seen = new Map();
  text.split('\n').forEach((line, i) => {
    const key = line.match(/^\s*"([^"]+)"\s*:/)?.[1];
    if (!key) return;
    if (seen.has(key)) report.error(file, i + 1, `ключ "${key}" уже есть в строке ${seen.get(key)} — оставьте один`);
    else seen.set(key, i + 1);
  });
}

/** Check all i18n files. Returns parsed dictionaries and whether any file failed to parse. */
export function checkI18n(root, report) {
  const files = walk(path.join(root, 'src'), (n) => n.endsWith('.json')).filter(
    (f) => /\/i18n\/(ru|ky)\.json$/.test(f) || /\/i18n\/common\.(ru|ky)\.json$/.test(f)
  );
  /** @type {Array<{ file: string, lang: string, dict: Record<string, string>, text: string }>} */
  const parsed = [];
  let failed = false;
  for (const file of files) {
    const text = read(file);
    duplicateKeys(file, text, report);
    const dict = parseJson(file, text, report);
    if (!dict) {
      failed = true;
      continue;
    }
    if (typeof dict._help !== 'string') report.error(file, 1, 'нет подсказки "_help" в начале файла');
    for (const [key, value] of Object.entries(dict)) {
      if (typeof value !== 'string') report.error(file, lineOfKey(text, key), `значение "${key}" должно быть текстом в кавычках`);
    }
    parsed.push({ file, lang: file.match(/(ru|ky)\.json$/)[1], dict, text });
  }

  for (const ru of parsed.filter((p) => p.lang === 'ru')) {
    const kyFile = ru.file.replace(/ru\.json$/, 'ky.json');
    const ky = parsed.find((p) => p.file === kyFile);
    if (!ky) {
      if (!exists(kyFile)) report.error(ru.file, undefined, `нет файла пары на кыргызском: ${path.relative(root, kyFile)}`);
      continue;
    }
    for (const key of Object.keys(ru.dict)) {
      if (!(key in ky.dict)) report.error(ky.file, undefined, `нет надписи "${key}" (есть в ru.json). Если перевода пока нет, напишите "TODO-KY"`);
    }
    for (const key of Object.keys(ky.dict)) {
      if (!(key in ru.dict)) report.error(ky.file, lineOfKey(ky.text, key), `надписи "${key}" нет в русском файле — лишний ключ или опечатка`);
    }
  }

  // The same key in two different files would override silently.
  const owner = new Map();
  for (const p of parsed.filter((x) => x.lang === 'ru')) {
    for (const key of Object.keys(p.dict)) {
      if (key === '_help') continue;
      if (owner.has(key)) report.error(p.file, lineOfKey(p.text, key), `ключ "${key}" уже есть в ${path.relative(root, owner.get(key))}`);
      else owner.set(key, p.file);
    }
  }
  return { parsed, failed };
}

export function lineOfKey(text, key) {
  const i = text.indexOf(`"${key}"`);
  return i === -1 ? undefined : lineOf(text, i);
}
