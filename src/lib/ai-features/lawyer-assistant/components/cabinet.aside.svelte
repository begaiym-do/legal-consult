<script>
  // The cabinet's assistant panel (CabinetAssistant, AI pages 11-12). On a computer — a column on the right,
  // on a phone — the whole screen (approved sketch, part A). Only the lawyer sees it.
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import Chat from './Chat.svelte';

  /** @type {{ ui: { open: boolean } }} */
  let { ui } = $props();
  const { t } = useI18n();
</script>

{#if ui.open}
  <aside class="panel" id="assistant-panel" aria-labelledby="assistant-title">
    <div class="head">
      <h2 id="assistant-title"><Icon name="sparkle" size={20} />{t('assistant.title')}</h2>
      <Button variant="outline" icon="close" label={t('assistant.close')} onclick={() => (ui.open = false)} />
    </div>
    <Chat mode="cabinet" quick={['today', 'unpaid', 'document', 'message']} />
    <p class="lock"><Icon name="lock" size={16} />{t('assistant.lock.cabinet')}</p>
    <p class="note">{t('assistant.note')}</p>
  </aside>
{/if}

<style>
  .panel {
    flex: 1 1 340px; max-width: 380px; min-width: 0; box-sizing: border-box; align-self: flex-start;
    position: sticky; top: var(--space-4); max-height: calc(100vh - 2 * var(--space-4));
    padding: 20px; border-radius: var(--radius-xl); background: var(--surface); border: 1.5px solid var(--ai-line);
    display: flex; flex-direction: column; gap: 14px;
  }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  h2 { margin: 0; display: flex; align-items: center; gap: 8px; font-family: var(--font-serif); font-size: var(--fs-h3-l); color: var(--ai); }
  .lock, .note { margin: 0; display: flex; align-items: center; gap: 6px; color: var(--muted); font-size: var(--fs-xs); }
  @media (max-width: 900px) {
    .panel { position: fixed; inset: 0; align-self: auto; z-index: 50; max-width: none; max-height: none; border-radius: 0; border: 0; padding: var(--space-4); }
  }
</style>
