<script>
  // One law opened in the room: title and "Open" (a link to cbd.minjust.gov.kg). The lawyer can remove it.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { roomAction } from './room-action.js';

  /** @type {{ law: { id: number, title: string, url: string }, canRemove?: boolean, onchanged: () => void }} */
  let { law, canRemove = false, onchanged } = $props();
  const { t } = useI18n();
  const title = $derived(law.title || t('room.law.untitled'));
</script>

<div class="card">
  <span class="title">{title}</span>
  <Button variant="primary" href={law.url} target="_blank" rel="noopener noreferrer">{t('room.law.open')}</Button>
  {#if canRemove}
    <form method="POST" action="?/removeLaw" use:enhance={roomAction({ onchanged })}>
      <input type="hidden" name="lawId" value={law.id} />
      <Button variant="ghost" icon="trash" type="submit" label={t('room.law.remove', { title })} />
    </form>
  {/if}
</div>

<style>
  .card { padding: 14px; border-radius: var(--radius-m); border: 1px solid var(--line); background: var(--bg); display: flex; align-items: center; gap: var(--space-2); }
  .title { flex: 1 1 auto; min-width: 0; font-size: var(--fs-note); font-weight: 600; line-height: 1.35; overflow-wrap: break-word; hyphens: auto; }
  form { display: contents; }
</style>
