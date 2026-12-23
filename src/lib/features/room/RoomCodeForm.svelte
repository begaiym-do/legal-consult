<script>
  // Room code (RoomCode): 4 digits from WhatsApp. 5 wrong codes → pause (the database counts them).
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import business from '#config/business.js';
  import site from '#config/site.js';
  import Button from '#lib/components/ui/Button.svelte';
  import CodeInput from '#lib/components/ui/CodeInput.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import ConsultationSummary from './ConsultationSummary.svelte';

  /** @type {{ consultation: { topic: string | null, startsAt: string, durationMinutes: number }, form: { error?: string, params?: Record<string, any> } | null }} */
  let { consultation, form } = $props();
  const { t } = useI18n();
  let code = $state('');
  let busy = $state(false);
  /** @type {HTMLFormElement | undefined} */
  let el = $state();
  const wa = site.whatsapp.replace(/\D/g, '');
</script>

<AuthCard title={t('room.code.title')} lead={t('room.code.lead')}>
  <ConsultationSummary {...consultation} />
  <form method="POST" class="form" bind:this={el} use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; code = ''; }; }}>
    <CodeInput length={business.roomCodeDigits} label={t('room.code.legend', { n: business.roomCodeDigits })} name="code"
      bind:value={code} invalid={!!form?.error} oncomplete={async () => { await tick(); el?.requestSubmit(); }} />
    <FormMessage code={form?.error} params={form?.params} context="room" />
    <Button variant="primary" size="l" type="submit" full disabled={busy}>{t('room.code.submit')}</Button>
  </form>
  <div class="foot">
    <span>{t('room.code.hint')}</span>
    {#if wa}<a href={`https://wa.me/${wa}`} target="_blank" rel="noopener">{t('room.code.noCode')}</a>{/if}
  </div>
</AuthCard>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .foot { display: flex; flex-direction: column; gap: var(--space-2); padding-top: var(--space-1); border-top: 1px solid var(--line); font-size: var(--fs-note); color: var(--muted); }
  .foot span { padding-top: var(--space-3); }
  a { font-weight: 600; }
</style>
