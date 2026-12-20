<script>
  import BookButton from '#lib/components/blocks/BookButton.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('auth.done.title')}</title></svelte:head>

<AuthCard badge="done" title={t('auth.done.title')} lead={t('auth.done.lead', { email: data.email })}>
  <ul class="notes">
    <li>{t('auth.done.howLogin')}</li>
    <li>{t('auth.done.whatsapp')}</li>
  </ul>
  <div class="actions">
    <BookButton full />
    <Button variant="outline" size="l" href="/account" full>{t('auth.done.toAccount')}</Button>
  </div>
</AuthCard>

<style>
  .notes { margin: 0; padding-left: var(--space-5); display: flex; flex-direction: column; gap: var(--space-2); font-size: var(--fs-note); }
  .actions { display: flex; flex-direction: column; gap: var(--space-3); }
</style>
