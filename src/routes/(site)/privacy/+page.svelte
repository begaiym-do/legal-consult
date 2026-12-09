<script>
  import ContentPage from '#lib/features/pages/ContentPage.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{t('legal.privacy')}</title></svelte:head>

<div class="legal">
  <h1>{t('legal.privacy')}</h1>
  <p class="draft">{t('legal.draft')}</p>
</div>
{#if data.doc}
  <ContentPage parts={data.doc.parts} fallback={data.doc.fallback} />
{/if}
<section id="cookies" class="legal">
  <h2>{t('legal.cookies')}</h2>
  <p>{t('cookies.notice.text')}</p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th scope="col">{t('cookies.table.name')}</th>
          <th scope="col">{t('cookies.table.purpose')}</th>
          <th scope="col">{t('cookies.table.duration')}</th>
          <th scope="col">{t('cookies.table.category')}</th>
        </tr>
      </thead>
      <tbody>
        {#each data.cookies as cookie (cookie.name)}
          <tr>
            <td><code>{cookie.name}</code></td>
            <td>{cookie.purpose}</td>
            <td>{cookie.duration}</td>
            <td>{t(`cookies.category.${cookie.category}`)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<style>
  .legal { width: 100%; max-width: var(--text-max); margin: 0 auto; padding: var(--space-7) var(--space-5) 0; }
  #cookies { padding-bottom: var(--space-7); }
  h1 { margin: 0 0 var(--space-3); font-size: var(--fs-h2); }
  h2 { margin: 0 0 var(--space-3); font-size: var(--fs-h3); }
  .draft { display: inline-block; margin: 0; padding: var(--space-1) var(--space-3); border-radius: var(--radius-s); background: var(--surface-2); font-size: var(--fs-small); }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: var(--fs-note); background: var(--surface); }
  th, td { text-align: left; vertical-align: top; padding: var(--space-2) var(--space-3); border: 1px solid var(--line); }
  code { word-break: break-all; }
</style>
