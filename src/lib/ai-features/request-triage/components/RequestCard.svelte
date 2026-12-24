<script>
  // The card of one request: time, earlier visits and debts (from the database), the AI points,
  // client documents and what to clarify. Without the client's AI consent: only facts and the original text.
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import InfoRow from '#lib/components/ui/InfoRow.svelte';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ r: any }} */
  let { r } = $props();
  const { t, lang } = useI18n();
  const at = $derived(new Date(r.startsAt));
</script>

<section class="card" aria-labelledby="card-t">
  <h3 id="card-t">{t('triage.card', { name: r.name })}</h3>
  {#if r.card}<AiBadge text={t('triage.cardAi')} />{:else}<p class="muted">{t('triage.cardNoAi')}</p>{/if}
  <div class="facts">
    <InfoRow label={t('triage.when')} value={`${formatDate(at, lang())}, ${formatTime(at, lang())}`} standalone />
    <InfoRow label={t('triage.before')} value={r.repeat ? t('triage.wasBefore') : t('triage.newClient')} standalone />
    <InfoRow label={t('triage.debt')} value={r.debt ? t('triage.debtYes') : t('triage.debtNo')} standalone />
  </div>
  {#if r.card?.points?.length}
    <h4>{t('triage.points')}</h4>
    <ul>{#each r.card.points as p, i (i)}<li>{p}</li>{/each}</ul>
  {/if}
  {#if r.documents.length}
    <h4>{t('triage.docs', { count: r.documents.length })}</h4>
    <ul class="docs">
      {#each r.documents as d (d.id)}<li><a href="/cabinet/documents/{d.id}" target="_blank" rel="noopener noreferrer">{d.fileName}</a></li>{/each}
    </ul>
  {/if}
  {#if r.card?.clarify?.length}
    <div class="clarify">
      <h4>{t('triage.clarify')}</h4>
      <ul>{#each r.card.clarify as c, i (i)}<li>{c}</li>{/each}</ul>
    </div>
  {/if}
  <details>
    <summary>{t('triage.original')}</summary>
    <p class="original">{r.original}</p>
  </details>
</section>

<style>
  .card { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); }
  h3 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h3); }
  h4 { margin: 0; font-size: var(--fs-small); text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
  .muted { margin: 0; font-size: var(--fs-small); color: var(--muted); }
  .facts { display: flex; flex-direction: column; gap: 4px; }
  ul { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; }
  .docs { list-style: none; padding: 0; }
  .docs a { display: inline-flex; align-items: center; min-height: var(--tap-min); color: var(--primary); }
  .clarify { display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-radius: var(--radius-m); background: var(--ai-soft); }
  summary { cursor: pointer; min-height: var(--tap-min); display: flex; align-items: center; color: var(--primary); }
  .original { white-space: pre-wrap; margin: 0; }
</style>
