// Front matter of a simple page: the block between «---» lines. Only «key: value» lines.

/**
 * @param {string} source file text
 * @returns {{ data: Record<string, string | number | boolean>, body: string, bodyStartLine: number, error: null | { line: number, message: string } }}
 */
export function parseFrontMatter(source) {
  const text = source.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n');
  if (lines[0].trim() !== '---') {
    return { data: {}, body: text, bodyStartLine: 1, error: { line: 1, message: 'NO_FRONT_MATTER' } };
  }
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  if (end === -1) {
    return { data: {}, body: '', bodyStartLine: 1, error: { line: 1, message: 'UNCLOSED_FRONT_MATTER' } };
  }
  /** @type {Record<string, string | number | boolean>} */
  const data = {};
  for (let i = 1; i < end; i++) {
    const raw = stripComment(lines[i]).trim();
    if (!raw) continue;
    const match = raw.match(/^([a-zA-Z][\w-]*)\s*:\s*(.*)$/);
    if (!match) {
      return { data, body: '', bodyStartLine: end + 2, error: { line: i + 1, message: 'BAD_LINE' } };
    }
    data[match[1]] = parseValue(match[2]);
  }
  return { data, body: lines.slice(end + 1).join('\n'), bodyStartLine: end + 2, error: null };
}

function stripComment(line) {
  let quote = '';
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseValue(value) {
  const v = value.trim();
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  const quoted = v.match(/^(["'])(.*)\1$/);
  return quoted ? quoted[2] : v;
}
