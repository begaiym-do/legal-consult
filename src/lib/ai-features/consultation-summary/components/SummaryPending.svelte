<script>
  // Sketch B: while the AI prepares the summary (the page runs the job itself, then reloads), and when it failed:
  // 'Retry' and 'Write it myself'. The consultation and the payment do not depend on it.
  import { onMount } from 'svelte';
  import { enhance } from '$app/forms';
  import { invalidateAll } from '$app/navigation';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ job: { status: string, runnable: boolean } | null }} */
  let { job } = $props();
  const { t } = useI18n();
  let running = $state(false);
  const failed = $derived(!running && job?.status === 'failed');

  async function run() {
    running = true;
    try {
      await fetch('?/run', { method: 'POST', body: new FormData(), headers: { 'x-sveltekit-action': 'true' } });
    } catch {
      // the page reloads and shows what the database says
    }
    await invalidateAll();
    running = false;
  }

  onMount(() => {
    if (job?.status === 'queued' && job.runnable) run();
    // another tab is running it: look again now and then
    const timer = setInterval(() => { if (!running && job?.status === 'running') invalidateAll(); }, 5000);
    return () => clearInterval(timer);
  });
</script>

{#if failed || (job && !job.runnable && job.status !== 'running')}
  <div class="box">
    <Notice tone="danger">{t(job?.runnable ? 'summary.failed.text' : 'summary.failed.limit')}</Notice>
    <div class="actions">
      {#if job?.runnable}<Button variant="strong" onclick={run}>{t('summary.failed.retry')}</Button>{/if}
      <form method="POST" action="?/manual" use:enhance><Button variant="outline" type="submit">{t('summary.failed.manual')}</Button></form>
    </div>
    <p class="muted">{t('summary.failed.manualHint')}</p>
  </div>
{:else}
  <div class="box" role="status">
    <p class="busy"><span class="spin" aria-hidden="true"></span>{t('summary.preparing.title')}</p>
    <p class="muted">{t('summary.preparing.text')}</p>
  </div>
{/if}

<style>
  .box { padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-3); max-width: 640px; }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  .busy { margin: 0; font-weight: 700; display: flex; align-items: center; gap: var(--space-3); }
  .spin { width: 18px; height: 18px; border-radius: 50%; border: 3px solid var(--ai-line); border-top-color: var(--ai); animation: spin 0.9s linear infinite; flex-shrink: 0; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
  .muted { margin: 0; color: var(--muted); font-size: var(--fs-note); }
</style>
