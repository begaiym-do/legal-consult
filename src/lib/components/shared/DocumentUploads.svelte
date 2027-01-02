<script>
  // Client documents before the consultation: pick files, each goes straight to the private storage by a
  // one-time link (a site function takes at most 4.5 MB), then the server checks it by its bytes and keeps a
  // clean copy (photos without metadata). The list shows what the lawyer will see.
  import { deserialize } from '$app/forms';
  import business from '#config/business.js';
  import FileUpload from '../ui/FileUpload.svelte';
  import { uploadDirect } from './direct-upload.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ documents: { id: string, fileName: string, sizeBytes: number }[], action: string, openHref: (id: string) => string }} */
  let { documents, action, openHref } = $props();
  const { t } = useI18n();
  const limits = { mb: business.documentMaxMb, max: business.documentsMaxFiles };
  const CODES = ['empty', 'tooBig', 'type', 'broken', 'tooMany', 'tooOften'];
  // svelte-ignore state_referenced_locally
  let list = $state(documents);
  let sending = $state(/** @type {File[]} */ ([]));
  let error = $state('');

  async function post(name, body) {
    const res = await fetch(`?/${name}&${action}`, { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
    const r = deserialize(await res.text());
    if (r.type === 'success' && r.data?.documents) list = r.data.documents;
    else error = r.type === 'failure' && r.data?.docError ? t(String(r.data.docError), limits) : t('docs.error.unavailable');
  }

  async function pick(files) {
    error = '';
    sending = files;
    for (const f of files) {
      try {
        const body = new FormData();
        body.set('upload', await uploadDirect(f, `?/prepareDoc&${action}`));
        body.set('fileName', f.name);
        await post('upload', body);
      } catch (e) {
        const code = e instanceof Error ? e.message : 'unavailable';
        error = t(`docs.error.${CODES.includes(code) ? code : 'unavailable'}`, limits);
      }
      sending = sending.slice(1);
    }
  }

  async function remove(i) {
    if (i >= list.length) return;
    error = '';
    const body = new FormData();
    body.set('id', list[i].id);
    await post('removeDoc', body).catch(() => (error = t('docs.error.unavailable')));
  }

  const shown = $derived([
    ...list.map((d) => ({ name: d.fileName, size: d.sizeBytes })),
    ...sending.map((f) => ({ name: f.name, size: f.size, status: t('docs.uploading') }))
  ]);
</script>

<section class="docs" aria-labelledby="docs-t">
  <h3 id="docs-t">{t('docs.title')}</h3>
  <p class="lead">{t('docs.lead', { count: list.length })}</p>
  <FileUpload label={t('docs.label')} hint={t('docs.hint', limits)} multiple maxFiles={limits.max}
    files={shown} error={error || undefined} onpick={pick} onremove={remove} />
  {#if list.length}
    <ul class="open">
      {#each list as d (d.id)}<li><a href={openHref(d.id)} target="_blank" rel="noopener noreferrer">{t('docs.open')}: {d.fileName}</a></li>{/each}
    </ul>
  {/if}
</section>

<style>
  .docs { display: flex; flex-direction: column; gap: var(--space-2); padding-top: var(--space-3); border-top: 1px solid var(--line); }
  h3 { margin: 0; font-size: var(--fs-body); }
  .lead { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  .open { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; font-size: var(--fs-small); }
  .open a { display: inline-flex; align-items: center; min-height: var(--tap-min); color: var(--primary); }
</style>
