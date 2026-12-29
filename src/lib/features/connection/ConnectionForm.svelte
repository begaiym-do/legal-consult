<script>
  // Settings → Connection (CabinetSettings, Connection tab): main way, backup way, hints, Save.
  // The page shows only what the server would accept; the server checks again (logic/connection-options.js).
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import RadioCards from '#lib/components/ui/RadioCards.svelte';
  import Toggle from '#lib/components/ui/Toggle.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { backupOptions, mainOptions, mainValue, otherProvider, SUGGEST_SECONDS } from '#lib/logic/connection-options.js';

  /**
   * @type {{ settings: import('#lib/server/db/connection-settings.js').ConnectionSettings, connected: string[],
   *   form?: any, testcall: import('svelte').Snippet<[string]> }}
   */
  let { settings, connected, form = null, testcall } = $props();
  const { t } = useI18n();
  const name = (p) => t(`consultations.providerName.${p}`);

  // svelte-ignore state_referenced_locally
  let main = $state(mainValue(settings));
  // svelte-ignore state_referenced_locally
  let backup = $state(settings.backupChannel);
  // svelte-ignore state_referenced_locally
  let suggest = $state(settings.suggestAudio);
  // svelte-ignore state_referenced_locally
  let seconds = $state(settings.suggestAudioAfterSeconds);
  // svelte-ignore state_referenced_locally
  let whatsapp = $state(settings.offerWhatsapp);
  let busy = $state(false);

  const mains = $derived(mainOptions(connected));
  const provider = $derived(mains.find((o) => o.value === main)?.provider ?? mains[0].provider);
  const mainCards = $derived(mains.map((o) => ({
    value: o.value,
    title: t(o.channel === 'audio' ? 'room.channel.audio' : 'connection.option.video'),
    hint: o.channel === 'audio' ? t('connection.option.audioVia', { provider: name(o.provider) }) : name(o.provider)
  })));
  const backupCards = $derived(backupOptions(provider, connected).map((c) => {
    if (c === 'audio') return { value: c, title: t('room.channel.audio'), hint: t('connection.backup.audioHint') };
    if (c === 'video_backup') {
      const other = otherProvider(provider, connected);
      return { value: c, title: t('connection.backup.other'), hint: other ? name(other) : '' };
    }
    return { value: c, title: t('consultations.channel.whatsapp'), hint: t('connection.backup.whatsappHint') };
  }));
  // The other service went away with the main choice: fall back to audio.
  $effect(() => {
    if (!backupCards.some((c) => c.value === backup)) backup = 'audio';
  });
</script>

<form method="POST" action="?/save" use:enhance={() => {
  busy = true;
  return async ({ update }) => { await update({ reset: false }); busy = false; };
}}>
  {#if !connected.length}<Notice tone="warn">{t('connection.noneConnected')}</Notice>{/if}

  <section class="card" aria-labelledby="c-main">
    <div>
      <h2 id="c-main">{t('connection.main.title')}</h2>
      <p class="lead">{t('connection.main.lead')}</p>
    </div>
    <RadioCards legend={t('connection.main.title')} hideLegend name="main" options={mainCards} bind:value={main} />
    <div class="test">{@render testcall(provider)}</div>
  </section>

  <section class="card" aria-labelledby="c-back">
    <div>
      <h2 id="c-back">{t('connection.backup.title')}</h2>
      <p class="lead">{t('connection.backup.lead')}</p>
    </div>
    <RadioCards legend={t('connection.backup.title')} hideLegend name="backup" options={backupCards} bind:value={backup} />
  </section>

  <section class="card hints" aria-labelledby="c-auto">
    <h2 id="c-auto">{t('connection.hints.title')}</h2>
    <div class="line">
      <Toggle title={t('connection.suggest.title')} hint={t('connection.suggest.hint')} name="suggestAudio" bind:checked={suggest}>
        {#snippet extra()}
          <span class="after">{t('connection.suggest.after')}
            <input type="number" name="seconds" min={SUGGEST_SECONDS.min} max={SUGGEST_SECONDS.max} step="1" required
              bind:value={seconds} aria-label={t('connection.suggest.label')} />
            {t('connection.suggest.unit')}</span>
        {/snippet}
      </Toggle>
    </div>
    <Toggle title={t('connection.whatsapp.title')} hint={t('connection.whatsapp.hint')} name="offerWhatsapp" bind:checked={whatsapp} />
  </section>

  {#if form?.saved}<Notice tone="ok">{t('connection.saved')}</Notice>{/if}
  {#if form?.error}<Notice tone="danger">{t(form.error, SUGGEST_SECONDS)}</Notice>{/if}
  {#if form?.dbError}<Notice tone="danger">{t('error.generic')}</Notice>{/if}

  <div class="actions">
    <Button variant="strong" size="l" type="submit" disabled={busy}>{t('connection.save')}</Button>
    <span class="note">{t('connection.note')}</span>
  </div>
</form>

<style>
  form { display: flex; flex-direction: column; gap: 20px; }
  .card { padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 14px; }
  .hints { gap: 6px; }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h3); font-weight: 700; }
  .hints h2 { margin-bottom: 6px; }
  .lead { margin: 2px 0 0; font-size: var(--fs-note); color: var(--muted); }
  .line { border-bottom: 1px solid var(--line); }
  .after { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--fs-note); white-space: nowrap; }
  .after input { width: 64px; height: 44px; box-sizing: border-box; padding: 0 var(--space-2); border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); color: var(--text); font: inherit; }
  .test { align-self: flex-start; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
  .note { flex: 1 1 320px; font-size: var(--fs-small); color: var(--muted); }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
