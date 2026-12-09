// Colours only from styles/tokens.css (rule 2): no #hex, rgb() or hsl() in components and other style files.
import path from 'node:path';
import { walk, read } from './files.js';

const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/;
const TOKENS = path.join('src', 'styles', 'tokens.css');

/** Lines inside <style> of a .svelte file, or every line of a .css file. */
function styleLines(file) {
  const lines = read(file).split('\n');
  if (file.endsWith('.css')) return lines.map((text, i) => ({ text, line: i + 1 }));
  const out = [];
  let inStyle = false;
  lines.forEach((text, i) => {
    if (/<style[\s>]/.test(text)) inStyle = true;
    if (inStyle) out.push({ text, line: i + 1 });
    if (text.includes('</style>')) inStyle = false;
  });
  return out;
}

export function checkColors(root, report) {
  const files = walk(path.join(root, 'src'), (n) => n.endsWith('.svelte') || n.endsWith('.css'));
  for (const file of files) {
    if (path.relative(root, file) === TOKENS) continue;
    for (const { text, line } of styleLines(file)) {
      if (COLOR.test(text.replace(/\/\*.*?\*\//g, ''))) {
        report.error(file, line, 'цвет написан прямо в стиле — возьмите его из styles/tokens.css (var(--…))');
      }
    }
  }
}
