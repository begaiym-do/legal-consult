// Collects errors and warnings and prints them in Russian (for the site owner) with file and line.
// On GitHub Actions also prints annotations, so the message shows next to the file in the pull request.

export function createReport(root) {
  /** @type {Array<{ file: string, line?: number, message: string }>} */
  const errors = [];
  /** @type {Array<{ file: string, line?: number, message: string }>} */
  const warnings = [];
  const rel = (file) => file.replace(root + '/', '');
  return {
    errors,
    warnings,
    error: (file, line, message) => errors.push({ file: rel(file), line, message }),
    warn: (file, line, message) => warnings.push({ file: rel(file), line, message })
  };
}

const where = (item) => `В файле ${item.file}${item.line ? `, строка ${item.line}` : ''}`;

export function printReport(report) {
  const gh = process.env.GITHUB_ACTIONS === 'true';
  for (const w of report.warnings) {
    console.log(`⚠️  ${where(w)}: ${w.message}`);
    if (gh) console.log(`::warning file=${w.file}${w.line ? `,line=${w.line}` : ''}::${w.message}`);
  }
  for (const e of report.errors) {
    console.log(`❌ ${where(e)}: ${e.message}`);
    if (gh) console.log(`::error file=${e.file}${e.line ? `,line=${e.line}` : ''}::${e.message}`);
  }
  if (report.errors.length) {
    console.log(`\nНайдено ошибок: ${report.errors.length}. Исправьте их — до этого pull request нельзя объединить (Merge).`);
  } else {
    console.log(`\n✅ Проверка пройдена.${report.warnings.length ? ` Предупреждений: ${report.warnings.length} (они не мешают Merge).` : ''}`);
  }
}

/** Line number (1-based) of a character position in text. */
export function lineOf(text, position) {
  return text.slice(0, position).split('\n').length;
}
