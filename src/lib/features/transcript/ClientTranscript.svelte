<script>
  // What the client sees under the video (approved sketches): 'transcription on' with the subtitles button,
  // 'transcription paused', or nothing at all while it is off. Subtitles are the last phrases; with Kyrgyz chosen
  // (live-captions), the AI translation from the server is shown under them.
  import { untrack } from 'svelte';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  // how often the server is asked while the transcription is on, ms (a translation comes a moment after the phrase)
  const POLL_MS = 5000;

  /**
   * @type {{ room: any, call: import('#lib/components/call/call.svelte.js').VideoCall,
   *   store: import('./store.svelte.js').TranscriptStore, translate?: boolean }}
   */
  let { room, call, store, translate = false } = $props();
  const { t } = useI18n();
  let captions = $state(true);
  const state = $derived(room.transcription);
  const kyrgyz = $derived(translate && room.captionLang === 'ky');
  const recent = $derived(
    kyrgyz
      ? store.lines.slice(-2).map((l) => ({ id: l.id, own: l.speaker === 'client', text: l.text, translation: l.translation }))
      : call.phrases.slice(-2).map((p) => ({ ...p, translation: null }))
  );

  $effect(() => {
    void room;
    if (state === 'off') return;
    untrack(() => store.refresh());
    const id = setInterval(() => store.refresh(), POLL_MS);
    return () => clearInterval(id);
  });
</script>

{#if state === 'on'}
  <section class="box on" aria-labelledby="client-transcript">
    <div class="head">
      <AiBadge text={t('transcript.client.on')} />
      <Button variant="ai" size="s" icon="sparkle" pressed={captions} onclick={() => (captions = !captions)}>
        {t(captions ? 'transcript.client.captionsOn' : 'transcript.client.captionsOff')}
      </Button>
    </div>
    <h2 id="client-transcript" class="sr">{t('transcript.client.captions')}</h2>
    {#if captions && recent.length}
      <div class="captions" aria-live="polite">
        {#each recent as p (p.id)}
          <p><span class="who">{t(p.own ? 'transcript.speaker.you' : 'transcript.speaker.lawyer')}</span> {p.text}</p>
          {#if p.translation}<p class="ky" lang="ky">{p.translation}</p>{/if}
        {/each}
      </div>
    {/if}
    <p class="note">{t('transcript.client.onText')}</p>
  </section>
{:else if state === 'paused'}
  <section class="box" role="status">
    <p class="title">{t('transcript.client.paused')}</p>
    <p class="note">{t('transcript.client.pausedText')}</p>
  </section>
{/if}

<style>
  .box { padding: var(--space-3); border-radius: var(--radius-m); background: var(--surface-2); display: flex; flex-direction: column; gap: var(--space-2); }
  .on { background: var(--ai-soft); border: 1px solid var(--ai-line); }
  .head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
  .captions { display: flex; flex-direction: column; gap: 4px; padding: 10px var(--space-3); border-radius: var(--radius-m); background: var(--surface); }
  .captions p { margin: 0; font-size: var(--fs-body); line-height: 1.45; }
  .captions .ky { color: var(--ai); font-size: var(--fs-note); margin-bottom: 4px; }
  .who { font-weight: 700; font-size: var(--fs-xs); color: var(--muted); }
  p { margin: 0; }
  .title { font-weight: 600; font-size: var(--fs-note); }
  .note { font-size: var(--fs-xs); color: var(--muted); line-height: 1.4; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
