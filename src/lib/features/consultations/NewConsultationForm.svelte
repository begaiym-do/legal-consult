<script>
  // New consultation (CabinetMain): client, WhatsApp, date and time in Bishkek, length, how we hold it,
  // topic, Google Document link. The server checks everything again (server/cabinet/consultation-form.js).
  import { enhance } from '$app/forms';
  import business from '#config/business.js';
  import features from '#config/features.js';
  import Button from '#lib/components/ui/Button.svelte';
  import PhoneField from '#lib/components/ui/PhoneField.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ settingsNote: string, form: { values?: Record<string, string>, fields?: Record<string, string>,
   *   error?: string, params?: Record<string, any> } | null }}
   */
  let { settingsNote, form } = $props();
  const { t } = useI18n();
  let busy = $state(false);
  const values = $derived(form?.values ?? {});
  const fields = $derived(form?.fields ?? {});
  const err = (k) => (fields[k] ? t(fields[k], { prefix: business.phoneCountryCode }) : undefined);
  let minutes = $state(String(business.schedule.slotMinutes));
  let channel = $state('settings');
  $effect(() => {
    if (values.minutes) minutes = values.minutes;
    if (values.channel) channel = values.channel;
  });
  const durations = business.durations.map((m) => ({ value: String(m), label: t('consultations.minutes', { count: m }) }));
  const channels = ['settings', 'video', 'audio', 'whatsapp'].map((c) => ({ value: c, label: t(`consultations.channel.${c}`) }));
</script>

<section class="card" aria-labelledby="new-title">
  <h2 id="new-title">{t('consultations.form.title')}</h2>
  {#if form?.error}<FormMessage code={form.error} params={form.params} context="lawyer" />{/if}
  <form method="POST" action="?/create" class="form"
    use:enhance={() => { busy = true; return async ({ update, result }) => { await update({ reset: result.type === 'success' }); busy = false; }; }}>
    <TextField label={t('consultations.form.client')} name="name" placeholder={t('consultations.form.clientPlaceholder')} required autocomplete="off" value={values.name ?? ''} error={err('name')} />
    <PhoneField label={t('consultations.form.whatsapp')} name="whatsapp" required value={values.whatsapp ?? ''} error={err('whatsapp')} />
    <div class="row">
      <TextField label={t('consultations.form.date')} name="date" type="date" required value={values.date ?? ''} error={err('date')} />
      <TextField label={t('consultations.form.time')} name="time" type="time" required value={values.time ?? ''} />
    </div>
    <div class="group">
      <span class="label" aria-hidden="true">{t('consultations.form.duration')}</span>
      <SegmentedControl label={t('consultations.form.duration')} options={durations} bind:value={minutes} variant="outline" stretch />
      <input type="hidden" name="minutes" value={minutes} />
      {#if err('minutes')}<p class="error">{err('minutes')}</p>{/if}
    </div>
    <div class="group channel">
      <span class="label" aria-hidden="true">{t('consultations.form.channel')}</span>
      <SegmentedControl label={t('consultations.form.channel')} options={channels} bind:value={channel} variant="outline" stretch />
      <input type="hidden" name="channel" value={channel} />
      {#if err('channel')}<p class="error">{err('channel')}</p>{/if}
      {#if settingsNote}<p class="hint">{settingsNote}</p>{/if}
    </div>
    <TextField label={t('consultations.form.topic')} name="topic" placeholder={t('consultations.form.topicPlaceholder')} maxlength="120" value={values.topic ?? ''} />
    <TextField label={t('consultations.form.doc')} name="docUrl" type="url" inputmode="url"
      note={features.autoCreateDocument ? t('consultations.form.docOptional') : undefined} required={!features.autoCreateDocument}
      hint={features.autoCreateDocument ? t('consultations.form.docAutoHint') : t('consultations.form.docHint')}
      value={values.docUrl ?? ''} error={err('docUrl')} />
    <Button variant="primary" size="l" type="submit" icon="plus" full disabled={busy}>{t('consultations.form.submit')}</Button>
  </form>
</section>

<style>
  .card { box-sizing: border-box; padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
  .group { display: flex; flex-direction: column; gap: var(--space-2); }
  .label { font-size: var(--fs-note); font-weight: 600; }
  .error { margin: 0; font-size: var(--fs-small); color: var(--danger); }
  .channel :global(.stretch) { grid-template-columns: auto repeat(3, minmax(0, 1fr)); }
  .channel :global(button) { white-space: nowrap; padding-inline: var(--space-3); }
  .hint { margin: 0; font-size: var(--fs-xs); color: var(--muted); }
  @media (max-width: 600px) {
    .card { padding: 20px var(--space-4); }
    .channel :global(.stretch) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .channel :global(button) { white-space: normal; padding-inline: var(--space-1); }
  }
</style>
