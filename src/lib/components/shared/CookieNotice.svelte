<script>
  // Cookie notice (spec 4.2). All cookies are necessary now, so it is a notice with an «OK» button.
  // If the registry gets a cookie of another category, it becomes an «Accept / Decline» choice automatically.
  import { onMount } from 'svelte';
  import { needsConsentChoice } from '#config/cookies.js';
  import { useI18n } from '#lib/i18n/context.js';

  const STORAGE_KEY = 'pz_cookie_notice';
  const { t } = useI18n();
  const choice = needsConsentChoice();
  let visible = $state(false);

  onMount(() => {
    try {
      visible = !localStorage.getItem(STORAGE_KEY);
    } catch {
      visible = true;
    }
  });

  /** @param {'ok' | 'accepted' | 'declined'} answer */
  function close(answer) {
    try {
      localStorage.setItem(STORAGE_KEY, answer);
    } catch {
      // without localStorage the notice simply shows again
    }
    visible = false;
  }
</script>

{#if visible}
  <div class="notice" role="region" aria-label={t('legal.cookies')}>
    <p>
      {choice ? t('cookies.notice.choiceText') : t('cookies.notice.text')}
      <a href="/privacy#cookies">{t('cookies.notice.more')}</a>
    </p>
    <div class="actions">
      {#if choice}
        <button type="button" class="secondary" onclick={() => close('declined')}>{t('cookies.notice.decline')}</button>
        <button type="button" onclick={() => close('accepted')}>{t('cookies.notice.accept')}</button>
      {:else}
        <button type="button" onclick={() => close('ok')}>{t('cookies.notice.ok')}</button>
      {/if}
    </div>
  </div>
{/if}

<style>
  .notice {
    position: fixed; left: var(--space-4); right: var(--space-4); bottom: var(--space-4); z-index: 50;
    max-width: 640px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4);
    padding: var(--space-4); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line);
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.12);
  }
  p { margin: 0; flex: 1 1 260px; font-size: var(--fs-note); }
  .actions { display: flex; gap: var(--space-2); }
  button {
    min-height: var(--tap-min); padding: 0 20px; border: 0; border-radius: var(--radius-m);
    background: var(--accent); color: var(--on-accent); font-weight: 600; font-size: var(--fs-note); cursor: pointer;
  }
  button.secondary { background: transparent; color: var(--primary); border: 1.5px solid var(--primary); }
</style>
