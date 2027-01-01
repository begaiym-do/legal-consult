<script>
  // Right card of AI page 8: 'Draft: ...' shown as in the mockup; 'Edit text' opens the fields.
  import Button from '#lib/components/ui/Button.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import DocumentText from '#lib/components/shared/DocumentText.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import TemplateDialog from './TemplateDialog.svelte';

  /**
   * @type {{ title: string, text: string, template: string | null, templates: Array<{ id: string, title: string }>,
   *   disabled?: boolean, canRewrite?: boolean }}
   */
  let { title = $bindable(), text = $bindable(), template = $bindable(), templates, disabled = false, canRewrite = false } = $props();
  const { t } = useI18n();
  let editing = $state(false);
  let choosing = $state(false);
</script>

<div class="head">
  <h2>{title ? t('summary.doc.title', { title }) : t('summary.doc.titleEmpty')}</h2>
  {#if !disabled && canRewrite && templates.length > 1}
    <Button variant="outline" onclick={() => (choosing = true)}>{t('summary.doc.template')}</Button>
  {/if}
</div>
{#if editing && !disabled}
  <TextField label={t('summary.doc.name')} name="documentTitle" bind:value={title} maxlength={200} />
  <TextArea label={t('summary.doc.text')} name="document" bind:value={text} rows={14} maxlength={12000} />
{:else}
  <input type="hidden" name="documentTitle" value={title} />
  <input type="hidden" name="document" value={text} />
  <div class="paper">{#if text}<DocumentText {text} />{:else}<p class="empty">{t('summary.doc.empty')}</p>{/if}</div>
{/if}
{#if !disabled}
  <div class="tools">
    <Button variant="secondary" size="s" icon={editing ? 'check' : 'file'} onclick={() => (editing = !editing)}>{t(editing ? 'summary.doc.preview' : 'summary.doc.edit')}</Button>
    {#if text}<p class="gaps">{t('summary.doc.gaps')}</p>{/if}
  </div>
  <TemplateDialog bind:open={choosing} {templates} current={template}
    onrewritten={(d) => { text = d.document; title = d.documentTitle; template = d.template; }} />
{/if}

<style>
  .head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .paper { padding: var(--space-5); border-radius: var(--radius-m); border: 1px solid var(--line); background: var(--bg); max-height: 560px; overflow: auto; }
  .empty { margin: 0; color: var(--muted); font-size: var(--fs-note); }
  .tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
  .gaps { margin: 0; flex: 1 1 240px; font-size: var(--fs-small); color: var(--muted); }
</style>
