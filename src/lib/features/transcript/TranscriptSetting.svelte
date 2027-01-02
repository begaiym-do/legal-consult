<script>
  // Settings -> Connection -> transcription (approved sketch C). The switch is off by default: then the rooms
  // look as before (no button, no consent). On: how each consultation starts — off (switched on by hand) or on.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import RadioCards from '#lib/components/ui/RadioCards.svelte';
  import Toggle from '#lib/components/ui/Toggle.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ value: string, form?: any }} value: none · off · on */
  let { value, form = null } = $props();
  const { t } = useI18n();
  // svelte-ignore state_referenced_locally
  let offer = $state(value !== 'none');
  // svelte-ignore state_referenced_locally
  let start = $state(value === 'on' ? 'on' : 'off');
  let busy = $state(false);
  const options = $derived([
    { value: 'off', title: t('transcript.settings.off'), hint: t('transcript.settings.offHint') },
    { value: 'on', title: t('transcript.settings.on'), hint: t('transcript.settings.onHint') }
  ]);
</script>

<form class="card" method="POST" action="?/transcription" aria-labelledby="t-title" use:enhance={() => {
  busy = true;
  return async ({ update }) => { await update({ reset: false }); busy = false; };
}}>
  <div>
    <h2 id="t-title">{t('transcript.settings.title')}</h2>
    <p class="lead">{t('transcript.settings.lead')}</p>
  </div>
  <Toggle title={t('transcript.settings.toggle')} hint={t('transcript.settings.toggleHint')} name="offer" bind:checked={offer} />
  {#if offer}
    <RadioCards legend={t('transcript.settings.start')} name="start" {options} columns={2} bind:value={start} />
    <p class="lead">{t('transcript.settings.consentNote')}</p>
  {/if}
  {#if form?.transcriptionSaved}<Notice tone="ok">{t('transcript.settings.saved')}</Notice>{/if}
  {#if form?.transcriptionError}<Notice tone="danger">{t(form.transcriptionError)}</Notice>{/if}
  <div><Button variant="strong" type="submit" disabled={busy}>{t('transcript.settings.save')}</Button></div>
</form>

<style>
  .card { padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h3); font-weight: 700; }
  .lead { margin: 2px 0 0; font-size: var(--fs-note); color: var(--muted); }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
