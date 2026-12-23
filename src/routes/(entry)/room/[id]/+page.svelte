<script>
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import ConsultationSummary from '#lib/features/room/ConsultationSummary.svelte';
  import RoomCodeForm from '#lib/features/room/RoomCodeForm.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('room.code.title')}</title></svelte:head>

{#if data.entered || form?.entered}
  <AuthCard badge="done" title={t('room.entered.title')} lead={t('room.entered.text')}>
    <ConsultationSummary {...data.consultation} />
  </AuthCard>
{:else}
  <RoomCodeForm consultation={data.consultation} {form} />
{/if}
