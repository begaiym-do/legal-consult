<script>
  // The 'Assistant' tab in the lawyer's room (RoomAssistant, AI page 10): sees the request, the documents and the
  // conversation. 'Copy to document' copies the clause and opens the document tab: the lawyer pastes it
  // (approved sketch: the site cannot write into the Google Document).
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import Chat from './Chat.svelte';

  /** @type {{ consultationId: string, show: (tab: string) => void }} */
  let { consultationId, show } = $props();
  const { t } = useI18n();
</script>

<section class="tab" aria-label={t('assistant.title')}>
  <Chat mode="room" {consultationId} quick={['clause', 'ask', 'dates']} onlaw={() => show('law')} ondoc={() => show('doc')} />
  <p class="lock"><Icon name="lock" size={16} />{t('assistant.lock.room')}</p>
</section>

<style>
  .tab { flex: 1 1 auto; min-height: 0; padding: var(--space-4) 20px 20px; border-radius: var(--radius-l); background: var(--surface); border: 1.5px solid var(--ai-line); display: flex; flex-direction: column; gap: 14px; }
  .lock { margin: 0; display: flex; align-items: center; gap: 6px; color: var(--muted); font-size: var(--fs-xs); }
</style>
