<script>
  // The client's subtitles tab (approved sketch B, mockup AiRoomClient): what is being said, the choice
  // no translation / Kyrgyz (only while live-captions is on) and the conversation with the AI translation.
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { postAction } from './transcript-client.js';

  /**
   * @type {{ room: any, store: import('./store.svelte.js').TranscriptStore, translate?: boolean, onchanged: () => void }}
   */
  let { room, store, translate = false, onchanged } = $props();
  const { t } = useI18n();
  let errorKey = $state('');
  const options = $derived([
    { value: 'none', label: t('transcript.subtitles.none') },
    { value: 'ky', label: t('transcript.subtitles.ky') }
  ]);

  /** @param {string} lang */
  async function choose(lang) {
    errorKey = await postAction('captionLang', 'lang', lang);
    onchanged();
  }
</script>

<section class="card" aria-labelledby="subtitles-title">
  <h2 id="subtitles-title">{t('transcript.subtitles.title')}</h2>
  {#if translate}
    <div class="choice">
      <span class="label">{t('transcript.subtitles.translation')}</span>
      <SegmentedControl {options} value={room.captionLang} label={t('transcript.subtitles.translation')} onchange={choose} />
    </div>
  {/if}
  {#if room.transcription === 'off'}
    <p class="muted">{t('transcript.subtitles.off')}</p>
  {/if}
  <ol class="lines" aria-live="polite">
    {#each store.lines.slice(-40) as line (line.id)}
      <li>
        <span class="who">{t(line.speaker === 'client' ? 'transcript.speaker.you' : 'transcript.speaker.lawyer')}</span>
        <span>{line.text}</span>
        {#if translate && room.captionLang === 'ky' && line.translation}
          <span class="ky" lang="ky">{line.translation} <AiBadge kind="translated" /></span>
        {/if}
      </li>
    {:else}
      <li class="muted">{t('transcript.on.empty')}</li>
    {/each}
  </ol>
  {#if errorKey}<Notice tone="danger">{t(errorKey)}</Notice>{/if}
  <p class="note">{t('transcript.client.onText')}</p>
</section>

<style>
  .card { padding: var(--space-4) 20px 20px; border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-body); font-weight: 700; }
  .choice { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
  .label { font-size: var(--fs-xs); color: var(--muted); }
  .lines { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; max-height: 520px; overflow-y: auto; }
  .lines li { display: flex; flex-direction: column; gap: 2px; font-size: var(--fs-note); line-height: 1.45; padding-top: 10px; border-top: 1px solid var(--line); }
  .lines li:first-child { border-top: 0; padding-top: 0; }
  .who { font-size: var(--fs-xs); font-weight: 700; color: var(--muted); }
  .ky { color: var(--ai); display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .muted { color: var(--muted); font-size: var(--fs-note); margin: 0; }
  .note { margin: 0; padding: 10px var(--space-3); border-radius: var(--radius-m); background: var(--surface-2); font-size: var(--fs-xs); color: var(--muted); }
</style>
