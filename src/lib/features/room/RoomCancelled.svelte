<script>
  // The room link of a cancelled consultation (sketch approved 2026-12-28): when it was, the lawyer's
  // reason, and a button to book another time.
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ startsAt: string, reason: string }} */
  let { startsAt, reason } = $props();
  const { t, lang } = useI18n();
  const at = $derived(new Date(startsAt));
</script>

<AuthCard title={t('room.cancelled.title')} lead={t('room.cancelled.text', { date: formatDate(at, lang()), time: formatTime(at, lang()) })}>
  {#if reason}<Notice tone="warn">{t('room.cancelled.reason', { reason })}</Notice>{/if}
  <Button variant="primary" size="l" full href="/book">{t('room.cancelled.book')}</Button>
</AuthCard>
