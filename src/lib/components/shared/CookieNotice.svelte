<script>
  // Cookie notice (spec 4.2). All cookies are necessary now, so it is a notice with an «OK» button.
  // If the registry gets a cookie of another category, it becomes an «Accept / Decline» choice automatically.
  import { onMount } from 'svelte';
  import { needsConsentChoice } from '#config/cookies.js';
  import { useI18n } from '#lib/i18n/context.js';
  import Button from '../ui/Button.svelte';

  /** @type {{ preview?: boolean }} preview: always visible, not fixed (for /dev/components) */
  let { preview = false } = $props();

  const STORAGE_KEY = 'pz_cookie_notice';
  const { t } = useI18n();
  const choice = needsConsentChoice();
  let visible = $state(false);

  onMount(() => {
    if (preview) {
      visible = true;
      return;
    }
    try {
      visible = !localStorage.getItem(STORAGE_KEY);
    } catch {
      visible = true;
    }
  });

  /** @param {'ok' | 'accepted' | 'declined'} answer */
  function close(answer) {
    if (!preview) {
      try {
        localStorage.setItem(STORAGE_KEY, answer);
      } catch {
        // without localStorage the notice simply shows again
      }
    }
    visible = false;
  }
</script>

{#if visible}
  <div class="notice" class:preview role="region" aria-label={t('legal.cookies')}>
    <p>
      {choice ? t('cookies.notice.choiceText') : t('cookies.notice.text')}
      <a href="/privacy#cookies">{t('cookies.notice.more')}</a>
    </p>
    <div class="actions">
      {#if choice}
        <Button variant="outline" size="s" onclick={() => close('declined')}>{t('cookies.notice.decline')}</Button>
        <Button variant="primary" size="s" onclick={() => close('accepted')}>{t('cookies.notice.accept')}</Button>
      {:else}
        <Button variant="primary" size="s" onclick={() => close('ok')}>{t('cookies.notice.ok')}</Button>
      {/if}
    </div>
  </div>
{/if}

<style>
  .notice {
    position: fixed; left: var(--space-4); right: var(--space-4); bottom: var(--space-4); z-index: 50;
    max-width: 640px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4);
    padding: var(--space-4); border-radius: var(--radius-l); background: var(--surface); color: var(--text);
    border: 1px solid var(--line); box-shadow: var(--shadow-pop);
  }
  .preview { position: static; margin: 0; }
  p { margin: 0; flex: 1 1 260px; font-size: var(--fs-note); }
  .actions { display: flex; gap: var(--space-2); }
</style>
