<script>
  // Right column of the lawyer login screens (CabinetLogin, CabinetLoginVerify): «step 2 of 2» pill, title, lead, form.
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ step?: number, title: string, lead?: string, children: import('svelte').Snippet }} */
  let { step, title, lead, children } = $props();
  const { t } = useI18n();
  const id = $props.id();
</script>

<section class="panel" aria-labelledby={id}>
  <div class="head">
    {#if step}<span class="step"><span class="num" aria-hidden="true">{step}</span>{t('auth.step', { n: step })}</span>{/if}
    <h1 {id}>{title}</h1>
    {#if lead}<p class="lead">{lead}</p>{/if}
  </div>
  {@render children()}
</section>

<style>
  .panel { width: 100%; max-width: 460px; display: flex; flex-direction: column; gap: var(--card-gap); }
  .head { display: flex; flex-direction: column; gap: var(--space-2); }
  .step {
    align-self: flex-start; display: inline-flex; align-items: center; gap: var(--space-2); padding: var(--space-1) var(--space-3) var(--space-1) var(--space-1);
    border-radius: var(--radius-pill); background: var(--surface-2); font-size: var(--fs-small); font-weight: 600;
  }
  .num {
    width: 24px; height: 24px; border-radius: var(--radius-pill); background: var(--primary); color: var(--on-primary);
    display: inline-flex; align-items: center; justify-content: center; font-size: var(--fs-xs); font-weight: 700;
  }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); line-height: 1.15; font-weight: 700; }
  .lead { margin: 0; font-size: var(--fs-lead-s); color: var(--muted); }
</style>
