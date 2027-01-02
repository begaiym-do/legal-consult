<script>
  // Settings -> AI, 'AI features' (approved sketch): the features in groups, each with its switch and this
  // month's spend. A switch saves at once. Every feature starts off.
  import { enhance } from '$app/forms';
  import Notice from '#lib/components/ui/Notice.svelte';
  import Toggle from '#lib/components/ui/Toggle.svelte';
  import { groupFeatures } from '#lib/logic/ai-settings.js';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatUsd } from './money.js';

  /**
   * @type {{ features: Array<{ id: string, group: string, needs: string | null, enabled: boolean, spentUsd: number }>,
   *   transcriptionOffered: boolean, form?: any }}
   */
  let { features, transcriptionOffered, form = null } = $props();
  const { t, lang } = useI18n();
  const groups = $derived(groupFeatures(features));
  /** @type {Record<string, boolean>} */
  let busy = $state({});
</script>

<section class="card" aria-labelledby="ai-features-title">
  <div>
    <h2 id="ai-features-title">{t('aiSettings.features.title')}</h2>
    <p class="lead">{t('aiSettings.features.lead')}</p>
  </div>
  {#if form?.featureError}<Notice tone="danger">{t(form.featureError)}</Notice>{/if}
  {#each groups as g (g.group)}
    <h3>{t(`aiSettings.group.${g.group}`)}</h3>
    {#each g.items as f (f.id)}
      <form class="row" method="POST" action="?/feature" use:enhance={() => {
        busy[f.id] = true;
        return async ({ update }) => { await update({ reset: false }); busy[f.id] = false; };
      }}>
        <input type="hidden" name="id" value={f.id} />
        <Toggle title={t(`aiFeature.${f.id}.name`)} hint={t(`aiFeature.${f.id}.about`)} name="enabled" checked={f.enabled}
          disabled={busy[f.id]} onchange={(_, input) => input.form?.requestSubmit()}>
          {#snippet extra()}<span class="spend">{f.spentUsd > 0 ? formatUsd(f.spentUsd, lang()) : '—'}</span>{/snippet}
        </Toggle>
        {#if f.needs === 'transcription' && !transcriptionOffered}
          <a class="need" href="/cabinet/settings/connection">{t('aiSettings.needs.transcription')}</a>
        {:else if f.needs && f.needs !== 'transcription'}
          <span class="need">{t('aiSettings.needs.feature', { name: t(`aiFeature.${f.needs}.name`) })}</span>
        {/if}
        <noscript><button type="submit" class="save">{t('ui.save')}</button></noscript>
      </form>
    {/each}
  {/each}
</section>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-2); }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  h3 { margin: var(--space-4) 0 0; font-size: var(--fs-xs); font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
  .lead { margin: 4px 0 0; font-size: var(--fs-note); color: var(--muted); }
  .row { border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 4px; padding-bottom: var(--space-2); }
  .spend { font-size: var(--fs-note); color: var(--muted); white-space: nowrap; }
  .need { align-self: flex-start; padding: 2px 10px; border-radius: var(--radius-pill); background: var(--warn-bg); color: var(--warn-text); font-size: var(--fs-xs); font-weight: 600; }
  a.need { text-decoration: underline; }
  .save { align-self: flex-start; }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
