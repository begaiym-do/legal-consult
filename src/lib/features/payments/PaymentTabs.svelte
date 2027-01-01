<script>
  // Filter of Payments: waiting / not paid / confirmed / not found, each with its count.
  import { useI18n } from '#lib/i18n/context.js';
  import { PAYMENT_TABS } from '#lib/logic/payments.js';

  /** @type {{ tab: string, counts: Record<string, number> }} */
  let { tab, counts } = $props();
  const { t } = useI18n();
</script>

<nav aria-label={t('payments.tabs.label')}>
  {#each PAYMENT_TABS as id (id)}
    <a href="?tab={id}" aria-current={id === tab ? 'page' : undefined} data-sveltekit-noscroll data-sveltekit-replacestate>
      {t(`payments.tab.${id}`)} <span class="count">{counts[id] ?? 0}</span>
    </a>
  {/each}
</nav>

<style>
  nav { display: flex; flex-wrap: wrap; gap: 6px; border-bottom: 1px solid var(--line); }
  a {
    min-height: 48px; padding: 0 14px; display: inline-flex; align-items: center; gap: var(--space-2); margin-bottom: -1px;
    border-bottom: 3px solid transparent; color: var(--muted); font-size: var(--fs-body); font-weight: 600; text-decoration: none;
  }
  a[aria-current='page'] { border-bottom-color: var(--primary); color: var(--text); }
  .count {
    min-width: 24px; height: 22px; padding: 0 7px; box-sizing: border-box; border-radius: var(--radius-pill); background: var(--surface-2);
    display: inline-flex; align-items: center; justify-content: center; font-size: var(--fs-xs); color: var(--text);
  }
  @media (max-width: 600px) { a { padding: 0 10px; font-size: var(--fs-note); } }
</style>
