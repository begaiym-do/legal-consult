<script>
  // The receipt form (PayUpload, PayPhone): the file goes straight to the private storage by a one-time
  // link as soon as it is picked; amount, date and comment go with the send button. The server checks everything again.
  import { deserialize, enhance } from '$app/forms';
  import business from '#config/business.js';
  import Button from '#lib/components/ui/Button.svelte';
  import FileUpload from '#lib/components/ui/FileUpload.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatNumber } from '#lib/logic/format.js';

  /** @type {{ amount: number, minDate: string, today: string, error?: string | null }} */
  let { amount, minDate, today, error = null } = $props();
  const { t } = useI18n();
  const params = { mb: business.receiptMaxMb, max: business.receiptCommentMaxLength, currency: business.currency };
  const FIELDS = ['amount', 'date', 'comment'];

  // svelte-ignore state_referenced_locally
  let sum = $state(formatNumber(amount));
  // svelte-ignore state_referenced_locally
  let date = $state(today);
  let comment = $state('');
  let file = $state(/** @type {{ name: string, size: number, done: boolean } | null} */ (null));
  let upload = $state('');
  let fileError = $state('');
  let busy = $state(false);
  // svelte-ignore state_referenced_locally
  let shown = $state(error);
  const fieldError = (f) => (shown === f ? t(`pay.error.${f}`, params) : undefined);
  const fileMessage = $derived(fileError || (shown && !FIELDS.includes(shown) ? t(`pay.error.${shown}`, params) : ''));

  async function pick([f]) {
    if (!f) return;
    fileError = '';
    shown = null;
    upload = '';
    file = { name: f.name, size: f.size, done: false };
    try {
      const body = new FormData();
      body.set('size', String(f.size));
      body.set('type', f.type);
      const res = await fetch('?/prepare', { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
      const r = deserialize(await res.text());
      if (r.type !== 'success' || !r.data?.uploadUrl) throw new Error(String(r.type === 'failure' ? r.data?.fileError : 'unavailable'));
      const put = await fetch(String(r.data.uploadUrl), { method: 'PUT', body: f, headers: { 'content-type': f.type, 'x-upsert': 'false' } });
      if (!put.ok) throw new Error('upload');
      upload = String(r.data.upload);
      file = { ...file, done: true };
    } catch (e) {
      file = null;
      const code = e instanceof Error ? e.message : 'upload';
      fileError = t(`pay.error.${['empty', 'tooBig', 'type', 'tooOften', 'sent', 'unavailable'].includes(code) ? code : 'upload'}`, params);
    }
  }

  function remove() {
    file = null;
    upload = '';
  }
</script>

<form
  method="POST" action="?/send" class="card"
  use:enhance={({ cancel }) => {
    if (!upload) { fileError = t('pay.error.file', params); cancel(); return; }
    busy = true;
    return async ({ result, update }) => {
      busy = false;
      if (result.type === 'failure') shown = String(result.data?.field ?? 'form');
      await update({ reset: false });
    };
  }}
>
  <h2 class="wide">{t('pay.receipt.title')}</h2>
  <h2 class="narrow">{t('pay.receipt.short')}</h2>
  <FileUpload
    label={t('pay.file.label')} hint={t('pay.file.hint', params)} error={fileMessage || undefined}
    files={file ? [{ name: file.name, size: file.size, status: t(file.done ? 'pay.file.uploaded' : 'pay.file.uploading') }] : []}
    onpick={pick} onremove={remove} phoneButtons={{ camera: t('pay.file.camera'), gallery: t('pay.file.gallery') }}
  />
  <input type="hidden" name="upload" value={upload} />
  <input type="hidden" name="fileName" value={file?.name ?? ''} />
  <div class="row">
    <TextField label={t('pay.amount', params)} name="amount" bind:value={sum} inputmode="numeric" size="l" required error={fieldError('amount')} />
    <TextField label={t('pay.date')} name="date" type="date" bind:value={date} min={minDate} max={today} size="l" required error={fieldError('date')} />
  </div>
  <TextArea
    label={t('pay.comment')} note={t('pay.optional')} name="comment" bind:value={comment} rows={2}
    maxlength={business.receiptCommentMaxLength} placeholder={t('pay.comment.placeholder')} error={fieldError('comment')}
  />
  {#if shown === 'form'}<Notice tone="danger">{t('pay.error.form')}</Notice>{/if}
  <div class="send">
    <Button type="submit" variant="primary" size="l" full icon="send" disabled={busy || (file !== null && !file.done)}>
      {busy ? t('pay.sending') : t('pay.send')}
    </Button>
    <p class="narrow note">{t('pay.lockNote.short')}</p>
  </div>
  <div class="wide"><Notice tone="warn" icon="lock">{t('pay.lockNote')}</Notice></div>
</form>

<style>
  .card { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); min-width: 0; }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
  .narrow { display: none; }
  .note { margin: 0; text-align: center; font-size: var(--fs-small); color: var(--muted); }
  @media (max-width: 600px) {
    .card { padding: 0; background: transparent; border: 0; }
    .wide { display: none; }
    .narrow { display: block; }
    .row { grid-template-columns: 1fr; }
    .send {
      position: sticky; bottom: 0; z-index: 2; margin: 0 calc(-1 * var(--space-4)); padding: var(--space-3) var(--space-4) var(--space-4);
      background: var(--surface); border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-2);
    }
  }
</style>
