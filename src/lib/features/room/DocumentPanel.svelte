<script>
  // Google Document that both edit (Main, spec 3.9). No link yet: the lawyer pastes it here, the client waits.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { docEmbedUrl } from '#lib/logic/doc-embed.js';
  import { roomAction } from './room-action.js';

  /** @type {{ room: any, onchanged: () => void, compact?: boolean }} */
  let { room, onchanged, compact = false } = $props();
  const { t } = useI18n();
  const src = $derived(docEmbedUrl(room.docUrl));
  let error = $state('');
  let busy = $state(false);
</script>

<section class="doc" aria-label={t('room.tabs.doc')}>
  <div class="head">
    <span class="icon"><Icon name="file" size={24} /></span>
    <div class="title">
      <h1>{room.topic}</h1>
      <span class="kind">{t('room.doc.kind')}</span>
    </div>
    {#if room.docUrl}
      <Button variant="secondary" size="s" iconEnd="external" href={room.docUrl} target="_blank" rel="noopener noreferrer">{t('room.doc.newTab')}</Button>
    {/if}
  </div>
  <div class="desk" class:compact>
    {#if src}
      <iframe {src} title={t('room.doc.frame', { topic: room.topic })} allow="clipboard-write" referrerpolicy="no-referrer"></iframe>
    {:else if room.role === 'lawyer'}
      <form class="add" method="POST" action="?/doc" use:enhance={roomAction({ onchanged, onerror: (k) => (error = k), onbusy: (b) => (busy = b) })}>
        <TextField label={t('room.doc.add.label')} name="docUrl" type="url" required hint={t('room.doc.add.hint')} error={error ? t(error) : undefined} />
        <Button variant="strong" type="submit" disabled={busy}>{t('room.doc.add.submit')}</Button>
      </form>
    {:else}
      <p class="wait">{t('room.doc.waitLawyer')}</p>
    {/if}
  </div>
</section>

<style>
  .doc { flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  .head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
  .icon { color: var(--primary); display: flex; }
  .title { flex: 1 1 240px; min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
  h1 { margin: 0; font-size: var(--fs-h3-l); overflow-wrap: anywhere; }
  .kind { font-size: var(--fs-xs); color: var(--muted); }
  .desk { flex: 1 1 auto; min-height: 560px; display: flex; border-radius: var(--radius-l); background: var(--surface-2); border: 1px solid var(--line); overflow: hidden; }
  .desk.compact { min-height: 420px; }
  @media (max-width: 900px) { .desk { min-height: 60vh; } }
  iframe { flex: 1 1 auto; width: 100%; border: 0; background: var(--paper); }
  .add { margin: auto; width: min(100%, 520px); box-sizing: border-box; padding: var(--space-5); display: flex; flex-direction: column; gap: var(--space-3); }
  .wait { margin: auto; padding: var(--space-5); color: var(--muted); text-align: center; }
</style>
