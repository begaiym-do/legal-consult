<script>
  // Consent 3 (subtitles and transcription) on the waiting screen (spec 4.9, 3.2). Only when the lawyer offers
  // transcription at all. The text is the lawyer's (content/legal/ru/consents/transcript.v*.md).
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ consent: { title: string, parts: Array<{ type: string, html?: string }> } | null, agreed: boolean, onchanged: () => void }}
   */
  let { consent, agreed, onchanged } = $props();
  const { t } = useI18n();
  let busy = $state(false);
  let failed = $state(false);
</script>

{#if agreed}
  <Notice tone="ok">{t('transcript.consent.done')}</Notice>
{:else if consent}
  <form class="box" method="POST" action="?/consent" use:enhance={() => {
    busy = true;
    return async ({ result }) => {
      busy = false;
      failed = result.type !== 'success';
      if (!failed) onchanged();
    };
  }}>
    <h2>{t('transcript.consent.title')}</h2>
    <p class="lead">{t('transcript.consent.lead')}</p>
    <!-- the legal text is rendered by markdown.js, already safe -->
    <div class="legal">{#each consent.parts as part}{#if part.type === 'html'}{@html part.html}{/if}{/each}</div>
    <Button variant="ai" type="submit" disabled={busy}>{t('transcript.consent.agree')}</Button>
    <p class="note">{t('transcript.consent.skip')}</p>
    {#if failed}<Notice tone="danger">{t('error.generic')}</Notice>{/if}
  </form>
{/if}

<style>
  .box { padding: var(--space-4); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-body); font-weight: 700; }
  p { margin: 0; }
  .lead { font-size: var(--fs-note); line-height: 1.45; }
  .legal { font-size: var(--fs-xs); color: var(--muted); line-height: 1.45; }
  .legal :global(p) { margin: 0; }
  .note { font-size: var(--fs-xs); color: var(--muted); }
</style>
