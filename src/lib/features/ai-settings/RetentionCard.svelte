<script>
  // Settings -> AI, 'Retention' (approved sketch, spec 4.8). An empty field for documents and receipts means
  // 'keep until deleted': their periods are the lawyer's decision. The cleanup runs every night.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { localeFor } from '#lib/logic/format.js';
  import business from '#config/business.js';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ retention: { transcript: number, aiLog: number, documents: number | null, receipts: number | null },
   *   lastCleanup: { at: string, result: Record<string, number | string> } | null, form?: any }}
   */
  let { retention, lastCleanup, form = null } = $props();
  const { t, tp, lang } = useI18n();
  const id = $props.id();
  let busy = $state(false);
  const rows = /** @type {const} */ (['transcript', 'documents', 'receipts', 'aiLog']);
  const bad = $derived(new Set(form?.retentionBad ?? []));
  const last = $derived.by(() => {
    if (!lastCleanup) return t('aiSettings.keep.never');
    const when = new Intl.DateTimeFormat(localeFor(lang()), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: business.timeZone })
      .format(new Date(lastCleanup.at));
    const r = lastCleanup.result;
    if (r.skipped) return t('aiSettings.keep.lastSkipped', { when });
    const records = Number(r.transcriptSegments ?? 0) + Number(r.aiLog ?? 0) + Number(r.technical ?? 0);
    const files = Number(r.receiptFiles ?? 0) + Number(r.documentFiles ?? 0);
    return t('aiSettings.keep.last', { when, records: tp('aiSettings.keep.records', records), files: tp('aiSettings.keep.files', files) });
  });
</script>

<form class="card" method="POST" action="?/retention" aria-labelledby="{id}-title" use:enhance={() => {
  busy = true;
  return async ({ update }) => { await update({ reset: false }); busy = false; };
}}>
  <h2 id="{id}-title">{t('aiSettings.keep.title')}</h2>
  {#each rows as row (row)}
    <div class="line">
      <label for="{id}-{row}"><b>{t(row === 'transcript' ? 'transcript.settings.title' : `aiSettings.keep.${row}`)}</b><span>{t(`aiSettings.keep.${row}.when`)}</span></label>
      <span class="num">
        <input id="{id}-{row}" name={row} inputmode="numeric" autocomplete="off" maxlength="4" value={retention[row] ?? ''}
          placeholder={row === 'documents' || row === 'receipts' ? '—' : undefined} aria-invalid={bad.has(row) ? 'true' : undefined} />
        {tp('schedule.rules.days', Number(retention[row] ?? 0) || 0)}
      </span>
    </div>
  {/each}
  <p class="note">{t('aiSettings.keep.note')} {last}</p>
  {#if form?.retentionSaved}<Notice tone="ok">{t('aiSettings.saved')}</Notice>{/if}
  {#if form?.retentionError}<Notice tone="danger">{t(form.retentionError)}</Notice>{/if}
  <div><Button variant="strong" type="submit" disabled={busy}>{t('ui.save')}</Button></div>
</form>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-2); }
  h2 { margin: 0 0 var(--space-2); font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-2) 0; border-top: 1px solid var(--line); }
  .line:first-of-type { border-top: 0; }
  label { display: flex; flex-direction: column; flex: 1 1 180px; }
  label span { font-size: var(--fs-small); color: var(--muted); }
  .num { display: inline-flex; align-items: center; gap: var(--space-2); }
  .num input { width: 90px; height: 48px; box-sizing: border-box; padding: 0 14px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); font: inherit; font-weight: 600; text-align: right; }
  .num input[aria-invalid='true'] { border: 2px solid var(--danger); }
  .note { margin: var(--space-2) 0 0; padding: 10px 12px; border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--fs-note); color: var(--muted); }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
