<script>
  // How a consultation goes: three steps (Home, simple pages via [[block:how-it-works]]).
  // The limit and the price come from config/business.js, never from the text.
  import business from '#config/business.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ id?: string }} */
  let { id = 'how' } = $props();
  const { t } = useI18n();
  const steps = [1, 2, 3];
</script>

<section {id} class="how" aria-labelledby="{id}-title">
  <h2 id="{id}-title">{t('how.title')}</h2>
  <div class="steps">
    {#each steps as n (n)}
      <article>
        <span class="num" aria-hidden="true">{n}</span>
        <h3>{t(`how.step${n}.title`)}</h3>
        <p>{t(`how.step${n}.text`, { max: business.problemMaxLength })}</p>
      </article>
    {/each}
  </div>
</section>

<style>
  .how { display: flex; flex-direction: column; gap: 20px; }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2); font-weight: 700; }
  .steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }
  article { padding: 22px; border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-2); }
  .num {
    width: 36px; height: 36px; border-radius: 50%; background: var(--accent-soft); color: var(--accent);
    display: flex; align-items: center; justify-content: center; font-weight: 700;
  }
  h3 { margin: 0; font-size: var(--fs-h3); font-weight: 700; }
  p { margin: 0; font-size: var(--fs-note); color: var(--muted); }
  @media (max-width: 760px) { .steps { grid-template-columns: 1fr; } }
</style>
