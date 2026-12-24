<script>
  // The three booking steps above the form; the current one is highlighted.
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ current?: 1 | 2 | 3 }} */
  let { current = 1 } = $props();
  const { t } = useI18n();
</script>

<ol aria-label={t('book.steps')}>
  {#each [1, 2, 3] as n (n)}
    <li aria-current={n === current ? "step" : undefined}><span class="n">{n}</span><span class="label">{t(`book.step.${n}`)}</span></li>
  {/each}
</ol>

<style>
  ol { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }
  li { min-height: var(--tap-min); display: flex; align-items: center; gap: 10px; padding: 0 14px; border-radius: var(--radius-field); background: var(--surface-2); color: var(--muted); font-size: var(--fs-small); font-weight: 600; }
  li[aria-current='step'] { background: var(--surface); color: var(--text); border: 1px solid var(--line); }
  .n { width: 26px; height: 26px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--surface); border: 1px solid var(--line); font-size: var(--fs-xs); }
  [aria-current='step'] .n { background: var(--strong); color: var(--on-strong); border-color: var(--strong); }
  @media (max-width: 600px) { li:not([aria-current='step']) { justify-content: center; padding: 0; } li:not([aria-current='step']) .label { display: none; } }
</style>
