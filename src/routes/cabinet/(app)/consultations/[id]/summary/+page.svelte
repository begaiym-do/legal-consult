<script>
  // 'Consultation results': the page knows only its slot; the summary feature fills it (spec 5.1).
  import Slot from '#lib/slots/Slot.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
  const s = $derived(data.state.summary);
</script>

<svelte:head><title>{t('summary.page.title', { name: data.state.consultation.clientName })}</title></svelte:head>

{#key `${s ? 'y' : 'n'}:${s?.status}:${s?.byAi}`}
  <Slot name="cabinet.consultation.summary" enabled={data.ai}
    props={{ state: data.state, templates: data.templates, translate: data.translate, canRewrite: data.canRewrite, form }} />
{/key}
