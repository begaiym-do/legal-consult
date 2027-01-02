// Writes docs/TODO-KY.md: every text that has no Kyrgyz yet (ky.json says «TODO-KY»), file by file, with the
// Russian text next to it — for the translator. Run: node scripts/ky-todo.js
import { globSync, readFileSync, writeFileSync } from 'node:fs';

const files = globSync('src/**/ky.json').concat(globSync('src/**/*.ky.json')).sort();
const out = [];
let total = 0;
for (const ky of files) {
  const ru = ky.endsWith('/ky.json') ? ky.replace(/ky\.json$/, 'ru.json') : ky.replace(/\.ky\.json$/, '.ru.json');
  if (ky.includes('/_template/') || ky.includes('/showcase/')) continue;
  const K = JSON.parse(readFileSync(ky, 'utf8'));
  const R = JSON.parse(readFileSync(ru, 'utf8'));
  const todo = Object.keys(K).filter((k) => k !== '_help' && String(K[k]).startsWith('TODO-KY'));
  if (!todo.length) continue;
  total += todo.length;
  out.push(`\n## \`${ky}\` — ${todo.length}\n\n| Ключ | По-русски |\n|---|---|`);
  for (const k of todo) out.push(`| \`${k}\` | ${String(R[k] ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`);
}
const head = `# Что ещё не переведено на кыргызский (TODO-KY)

Всего: **${total}**. Пока перевода нет, на сайте показан русский текст.

Как перевести: откройте файл \`ky.json\` из заголовка, найдите ключ и вместо \`"TODO-KY"\` впишите кыргызский текст. Слова в фигурных скобках (\`{name}\`, \`{price}\`) не переводите — это подстановки. Юридические тексты (соглашение, политика, согласия) машинно не переводятся: их пишет юрист.

Список собирает \`node scripts/ky-todo.js\` (попросите Claude Code обновить его после перевода). Витрина \`/dev/components\` в список не входит.
`;
writeFileSync('docs/TODO-KY.md', head + out.join('\n') + '\n');
console.log(`docs/TODO-KY.md: ${total}`);
