<script>
  // CabinetMain: greeting, New consultation on the left, the list on the right (one column on a phone).
  // After an action the server returns the ready WhatsApp message; it opens in MessageDialog.
  import site from '#config/site.js';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import Slot from '#lib/slots/Slot.svelte';
  import CabinetGreeting from '#lib/features/consultations/CabinetGreeting.svelte';
  import ConsultationList from '#lib/features/consultations/ConsultationList.svelte';
  import MessageDialog from '#lib/features/consultations/MessageDialog.svelte';
  import NewConsultationForm from '#lib/features/consultations/NewConsultationForm.svelte';
  import { settingsNote } from '#lib/features/consultations/settings-note.js';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t, lang } = useI18n();
  const firstName = $derived((site.lawyerName[lang()] ?? site.lawyerName.ru).split(/\s+/)[0]);
  let dialogOpen = $state(false);
  // stage 12: the assistant's button (greeting) and panel (aside) share this
  const assistant = $state({ open: false });
  $effect(() => { if (form?.dialog) dialogOpen = true; });

  const subtitle = $derived.by(() => {
    const d = form?.dialog;
    if (!d) return '';
    const at = new Date(d.startsAt);
    return [d.client, `${formatDate(at, lang())}, ${formatTime(at, lang())}`, t('consultations.minutes', { count: d.minutes }), d.topic]
      .filter(Boolean).join(' · ');
  });
</script>

<svelte:head><title>{t('cabinet.nav.consultations')}</title></svelte:head>

<div class="with-aside">
<div class="page">
  <CabinetGreeting {firstName} today={data.summary.today} week={data.summary.week} total={data.upcoming.length}>
    {#snippet extra()}<Slot name="cabinet.greeting" enabled={data.ai} props={{ ui: assistant }} />{/snippet}
  </CabinetGreeting>
  {#if data.loadError}<FormMessage code={data.loadError} context="lawyer" />{/if}
  {#if form?.action === 'list' && form?.error}<FormMessage code={form.error} context="lawyer" />{/if}
  <Slot name="cabinet.requests" enabled={data.ai} props={{ data: data.requestsSlot }} />
  <div class="columns">
    <div class="new">
      <NewConsultationForm settingsNote={settingsNote(data.settings, t)} form={form?.action === 'create' && !form?.dialog ? form : null} />
    </div>
    <div class="list">
      <ConsultationList upcoming={data.upcoming} past={data.past} origin={data.origin}>
        {#snippet upcomingExtra(item)}
          <Slot name="cabinet.consultation.card" enabled={data.ai} props={{ item, data: data.gistSlot }} />
        {/snippet}
        {#snippet pastExtra(item)}
          <Slot name="cabinet.consultation.after" enabled={data.ai} props={{ item, data: data.pastSlot }} />
        {/snippet}
      </ConsultationList>
    </div>
  </div>
</div>
<Slot name="cabinet.aside" enabled={data.ai} props={{ ui: assistant }} />
</div>

{#if form?.dialog}
  {#key form.dialog}
    <MessageDialog bind:open={dialogOpen} variant={form.dialog.variant} {subtitle} message={form.dialog.message} />
  {/key}
{/if}

<style>
  .with-aside { display: flex; gap: 20px; align-items: flex-start; }
  .page { flex: 3 1 0; min-width: 0; display: flex; flex-direction: column; gap: 20px; }
  .columns { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
  .new { flex: 2 1 440px; min-width: 0; }
  .list { flex: 3 1 560px; min-width: 0; }
  @media (max-width: 600px) { .new, .list { flex-basis: 100%; } }
</style>
