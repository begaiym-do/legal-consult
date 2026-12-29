<script>
  // Booking (BookRequest): problem, name and WhatsApp, then a click on a free time books it and signs the agreement.
  import { enhance } from '$app/forms';
  import business from '#config/business.js';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import PhoneField from '#lib/components/ui/PhoneField.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import AgreementBox from '#lib/features/booking/AgreementBox.svelte';
  import BookLocked from '#lib/features/booking/BookLocked.svelte';
  import BookSteps from '#lib/features/booking/BookSteps.svelte';
  import TimePicker from '#lib/components/shared/TimePicker.svelte';
  import Slot from '#lib/slots/Slot.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
  let busy = $state(false);
  const values = $derived(form?.values ?? {});
  let problem = $state('');
  $effect(() => { if (form?.values) problem = form.values.problem ?? ''; });
  const err = (k) => (form?.fields?.[k] ? t(form.fields[k], form.params) : undefined);
</script>

<svelte:head><title>{t('book.title')}</title></svelte:head>

<div class="book">
  <h1>{t('book.title')}</h1>
  <BookSteps current={1} />

  {#if data.loadError}
    <FormMessage code={data.loadError} />
  {:else}
    <form method="POST" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
      <section class="card" aria-labelledby="problem-title">
        <Slot name="booking.problem" enabled={data.ai} props={{ values, error: err('problem') }}>
          <h2 id="problem-title">{t('book.problem.title')}</h2>
          <TextArea label={t('book.problem.label')} name="problem" rows={4} maxlength={business.problemMaxLength} counter
            hint={t('book.problem.hint', { max: business.problemMaxLength })} bind:value={problem} error={err('problem')} required />
        </Slot>
        <div class="two">
          <TextField label={t('book.name')} name="name" autocomplete="name" maxlength="80" value={values.name ?? ''} error={err('name')} required />
          <PhoneField label={t('book.whatsapp')} name="whatsapp" hint={t('book.whatsappHint')} value={values.whatsapp ?? ''} error={err('whatsapp')} required />
        </div>
      </section>

      {#if form?.locked}
        <BookLocked locked={form.locked} />
      {:else}
        <section class="card" aria-labelledby="time-title">
          <div>
            <h2 id="time-title">{t('book.time.title')}</h2>
            <p class="lead">{t('book.time.lead')}</p>
          </div>
          {#if form?.error}<FormMessage code={form.error} params={form.params} />{/if}
          <TimePicker days={data.days} disabled={busy} />
          <AgreementBox agreement={data.agreement} />
        </section>
      {/if}
    </form>
  {/if}
</div>

<style>
  .book { width: 100%; max-width: var(--content-max); margin: 0 auto; padding: var(--space-6) var(--space-5) var(--space-7); display: flex; flex-direction: column; gap: var(--space-4); box-sizing: border-box; }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); }
  form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .card { padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); }
  h2 { margin: 0 0 var(--space-1); font-family: var(--font-serif); font-size: var(--fs-h2-s); }
  .lead { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
  @media (max-width: 600px) { .book { padding: var(--space-5) var(--space-3); } .card { padding: var(--space-4); } .two { grid-template-columns: 1fr; } }
</style>
