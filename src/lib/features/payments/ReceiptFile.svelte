<script>
  // The client's receipt in the check panel (Payments): a paper picture, file name, size and an open link.
  // The link gives a one-minute signed address; the file itself stays in the private storage.
  import { useI18n } from '#lib/i18n/context.js';
  import { formatFileSize } from '#lib/logic/format.js';

  /** @type {{ id: string, fileName: string | null, sizeBytes: number | null }} */
  let { id, fileName, sizeBytes } = $props();
  const { t, lang } = useI18n();
  const units = $derived([t('ui.size.b'), t('ui.size.kb'), t('ui.size.mb')]);
</script>

<div class="file">
  <span class="paper" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span>
  <span class="text">
    <span class="name">{fileName ?? t('payments.receipt.name')}</span>
    <span class="meta">{sizeBytes ? t('payments.receipt.meta', { size: formatFileSize(sizeBytes, lang(), units) }) : t('payments.receipt.metaNoSize')}</span>
  </span>
  <a href="/cabinet/payments/{id}/receipt" target="_blank" rel="noopener noreferrer">{t('payments.receipt.open')}</a>
</div>

<style>
  .file { display: flex; align-items: center; gap: 14px; padding: var(--space-3); border-radius: var(--radius-card-s); background: var(--surface-2); }
  .paper {
    width: 64px; height: 84px; flex-shrink: 0; box-sizing: border-box; padding: 10px 8px; border-radius: 6px;
    background: var(--field); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 6px;
  }
  .paper i { height: 4px; border-radius: 2px; background: var(--line); }
  .paper i:nth-child(1) { width: 70%; } .paper i:nth-child(2) { width: 90%; } .paper i:nth-child(3) { width: 60%; } .paper i:nth-child(4) { width: 80%; }
  .paper b { height: 8px; width: 55%; margin-top: auto; border-radius: 2px; background: var(--accent); }
  .text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
  .name { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .meta { font-size: var(--fs-small); color: var(--muted); }
  a {
    min-height: var(--tap-min); padding: 0 14px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--surface);
    display: inline-flex; align-items: center; font-size: var(--fs-note); font-weight: 600; text-decoration: none; color: var(--text);
  }
</style>
