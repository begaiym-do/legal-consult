<script>
  // Sketch B, right: 'Another template' — the AI rewrites only the document by the chosen template.
  import { untrack } from 'svelte';
  import { deserialize } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import RadioCards from '#lib/components/ui/RadioCards.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ open?: boolean, templates: Array<{ id: string, title: string }>, current: string | null,
   *   onrewritten: (d: { document: string, documentTitle: string, template: string }) => void }}
   */
  let { open = $bindable(false), templates, current, onrewritten } = $props();
  const { t } = useI18n();
  let chosen = $state(untrack(() => current ?? templates[0]?.id));
  let busy = $state(false);
  let errorKey = $state('');

  async function rewrite() {
    busy = true;
    errorKey = '';
    try {
      const body = new FormData();
      body.set('template', String(chosen));
      const res = await fetch('?/template', { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
      const result = deserialize(await res.text());
      if (result.type === 'success' && result.data?.rewritten) {
        onrewritten(/** @type {any} */ (result.data.rewritten));
        open = false;
      } else errorKey = (result.type === 'failure' && /** @type {any} */ (result.data)?.error) || 'summary.error.template';
    } catch {
      errorKey = 'summary.error.template';
    }
    busy = false;
  }
</script>

<Modal bind:open title={t('summary.doc.template')} subtitle={t('summary.template.lead')} width={520}>
  <RadioCards legend={t('summary.template.legend')} hideLegend name="template" columns={1}
    options={templates.map((x) => ({ value: x.id, title: x.title }))} bind:value={chosen} />
  {#if errorKey}<Notice tone="danger">{t(errorKey)}</Notice>{/if}
  {#snippet actions()}
    <Button variant="strong" disabled={busy || !chosen} onclick={rewrite}>{t('summary.template.rewrite')}</Button>
    <Button variant="outline" onclick={() => (open = false)}>{t('ui.cancel')}</Button>
  {/snippet}
</Modal>
