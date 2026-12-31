<script>
  // File picker with a drop zone (receipt, documents). It only picks files: checking and sending is the page's job,
  // and the server checks the type by the first bytes again (spec 4.5).
  import Icon from './Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatFileSize } from '#lib/logic/format.js';

  /**
   * @type {{ label: string, hint: string, name?: string, accept?: string, multiple?: boolean, maxFiles?: number,
   *   files?: Array<{ name: string, size: number, status?: string }>, error?: string, onpick?: (files: File[]) => void,
   *   onremove?: (index: number) => void, phoneButtons?: { camera: string, gallery: string } }}
   * phoneButtons: on a phone, two buttons (camera and gallery) instead of the drop zone (PayPhone).
   */
  let {
    label, hint, name, accept = 'image/jpeg,image/png,application/pdf', multiple = false, maxFiles = 1,
    files = [], error, onpick, onremove, phoneButtons
  } = $props();

  const id = $props.id();
  const { t, lang } = useI18n();
  let over = $state(false);
  const full = $derived(files.length >= maxFiles);

  function pick(list) {
    if (list?.length) onpick?.([...list].slice(0, Math.max(0, maxFiles - files.length)));
  }
</script>

<div class="upload">
  <span class="label" id="{id}-label">{label}</span>
  {#if !full}
    <label
      for={id} class="zone" class:over class:invalid={!!error}
      ondragover={(e) => { e.preventDefault(); over = true; }} ondragleave={() => (over = false)}
      ondrop={(e) => { e.preventDefault(); over = false; pick(e.dataTransfer?.files); }}
    >
      <Icon name="upload" size={26} />
      <span class="main">{t('ui.upload.drop')} <u>{t('ui.upload.choose')}</u></span>
      <span class="hint">{hint}</span>
    </label>
    <input {id} {name} {accept} {multiple} type="file" class="visually-hidden" aria-labelledby="{id}-label" onchange={(e) => pick(e.currentTarget.files)} />
    {#if phoneButtons}
      <div class="phone">
        <label for="{id}-camera" class="pick"><Icon name="camera" size={24} /><span>{phoneButtons.camera}</span></label>
        <label for="{id}-gallery" class="pick"><Icon name="image" size={24} /><span>{phoneButtons.gallery}</span></label>
      </div>
      <input id="{id}-camera" accept="image/jpeg,image/png" capture="environment" type="file" class="visually-hidden" onchange={(e) => pick(e.currentTarget.files)} />
      <input id="{id}-gallery" {accept} type="file" class="visually-hidden" onchange={(e) => pick(e.currentTarget.files)} />
    {/if}
  {/if}
  {#if error}<span class="error" role="alert">{error}</span>{/if}
  {#each files as file, i (file.name + i)}
    <div class="file">
      <span class="ico"><Icon name="file" /></span>
      <span class="meta">
        <span class="fname">{file.name}</span>
        <span class="size">{formatFileSize(file.size, lang(), [t('ui.size.b'), t('ui.size.kb'), t('ui.size.mb')])}{file.status ? ` · ${file.status}` : ''}</span>
      </span>
      {#if onremove}
        <button type="button" aria-label="{t('ui.upload.remove')}: {file.name}" onclick={() => onremove(i)}><Icon name="trash" size={18} /></button>
      {/if}
    </div>
  {/each}
</div>

<style>
  .upload { display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; }
  .label { font-size: var(--fs-note); font-weight: 600; }
  .zone {
    display: flex; flex-direction: column; align-items: center; gap: var(--space-2); padding: 28px 20px; border-radius: var(--radius-card-s);
    border: 2px dashed var(--upload-line); background: var(--field); text-align: center; cursor: pointer;
  }
  .phone { display: none; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
  .pick {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-2); min-height: 88px; padding: var(--space-3);
    border-radius: var(--radius-card-s); border: 2px dashed var(--upload-line); background: var(--field); font-weight: 600; text-align: center; cursor: pointer;
  }
  @media (max-width: 600px) {
    .phone { display: grid; }
    .upload:has(.phone) .zone { display: none; }
  }
  .zone.over { border-color: var(--accent); background: var(--accent-soft); }
  .zone.invalid { border-color: var(--danger); }
  .main { font-size: var(--fs-lead-s); font-weight: 600; }
  u { text-underline-offset: 3px; }
  .hint { font-size: var(--fs-small); color: var(--muted); }
  .error { font-size: var(--fs-small); color: var(--danger); font-weight: 500; }
  .file { display: flex; align-items: center; gap: var(--space-3); padding: 10px 12px; border-radius: var(--radius-m); border: 1px solid var(--line); background: var(--surface-2); }
  .ico { width: 44px; height: 44px; border-radius: var(--radius-xs); background: var(--primary-soft); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .meta { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
  .fname { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .size { font-size: var(--fs-small); color: var(--muted); }
  button { width: var(--tap-min); height: var(--tap-min); border-radius: var(--radius-field); border: 0; background: transparent; color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; }
</style>
