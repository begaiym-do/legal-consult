<script>
  // My documents: the same uploader as after the booking.
  import DocumentUploads from '#lib/components/shared/DocumentUploads.svelte';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t, lang } = useI18n();
  const at = $derived(new Date(data.consultation.startsAt));
</script>

<svelte:head><title>{t('account.docs.title')}</title></svelte:head>

<section class="docs">
  <a class="back" href="/account">{t('account.docs.back')}</a>
  <h1>{t('account.docs.title')}</h1>
  <p class="lead">{data.consultation.topic ? `${data.consultation.topic} · ` : ''}{t('account.docs.lead', { day: formatDate(at, lang()), time: formatTime(at, lang()) })}</p>
  <DocumentUploads documents={data.documents} action="" openHref={(id) => `/account/documents/${data.consultation.id}/file?id=${id}`} />
</section>

<style>
  .docs { width: 100%; max-width: 720px; margin: 0 auto; padding: var(--space-6) var(--space-5) var(--space-7); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-4); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); }
  .lead { margin: 0; color: var(--muted); }
  .back { font-size: var(--fs-note); font-weight: 600; min-height: var(--tap-min); display: inline-flex; align-items: center; }
</style>
