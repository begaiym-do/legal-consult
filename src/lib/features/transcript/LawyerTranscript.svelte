<script>
  // The lawyer's transcription card (approved sketch A): off -> a button to switch it on; on -> the live text with
  // pause and off buttons; paused -> a resume button. While on, each finished phrase from the Daily call is sent
  // to the server, which keeps it only while the transcription is on.
  import { untrack } from 'svelte';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatTime } from '#lib/logic/format.js';
  import { markedParts, markKinds } from './marks.js';
  import { keepPhrase, setState } from './transcript-client.js';

  /**
   * @type {{ room: any, call: import('#lib/components/call/call.svelte.js').VideoCall, url: string, onchanged: () => void,
   *   store: import('./store.svelte.js').TranscriptStore, notes?: boolean }}
   * notes: live-notes is on, so the AI's marks (date, sum, agreed) are shown
   */
  let { room, call, url, onchanged, store, notes = false } = $props();
  const { t, lang } = useI18n();

  let busy = $state(false);
  let errorKey = $state('');
  let pausedAt = $state(/** @type {Date | null} */ (null));
  let autoTried = false;
  let restartTried = false;

  const state = $derived(room.transcription);
  const daily = $derived(call.status === 'daily');
  const canStart = $derived(room.transcriptConsent && daily);
  const clock = (ms) => formatTime(new Date(Date.parse(room.startedAt) + ms), lang());

  // the server is asked again whenever the room changes (a new phrase, marks, a switch)
  $effect(() => {
    void room;
    untrack(() => store.refresh());
  });

  // While on, every finished phrase goes to the server; a phrase it refuses is not shown either.
  $effect(() => {
    if (state !== 'on') return;
    call.onphrase = async (p) => {
      const speaker = p.own ? 'lawyer' : 'client';
      const kept = await keepPhrase(url, { speaker, text: p.text });
      if (kept) store.add({ id: kept.id, speaker, text: p.text, startedMs: kept.startedMs });
    };
    return () => (call.onphrase = null);
  });

  $effect(() => {
    if (state === 'paused' && !untrack(() => pausedAt)) pausedAt = new Date();
    if (state !== 'paused') pausedAt = null;
  });

  // Setting 'on from the start': once the Daily call is up. And if the call was made again (a new Daily room after
  // a switch), the service is asked to start once more.
  $effect(() => {
    if (!daily) { restartTried = false; return; }
    if (state === 'off' && room.transcriptionStart === 'on' && room.transcriptConsent && !autoTried) {
      autoTried = true;
      untrack(() => change('on'));
    } else if (state === 'on' && !call.transcribing && !restartTried) {
      restartTried = true;
      const id = setTimeout(() => !call.transcribing && change('on'), 4000);
      return () => clearTimeout(id);
    }
  });

  /** @param {'on' | 'paused' | 'off'} next */
  async function change(next) {
    busy = true;
    errorKey = await setState(next);
    busy = false;
    onchanged();
  }
</script>

<section class="card" aria-labelledby="transcript-title">
  <div class="head">
    <h2 id="transcript-title">{t('transcript.title')}</h2>
    {#if state === 'on'}<AiBadge text={t('transcript.on.badge')} />
    {:else}<span class="state">{t(`transcript.state.${state}`)}</span>{/if}
  </div>

  {#if state === 'off'}
    <p class="title">{t('transcript.off.title')}</p>
    <p class="muted">{t('transcript.off.text')}</p>
    {#if !room.transcriptConsent}<p class="muted">{t('transcript.off.noConsent')}</p>
    {:else if !daily}<p class="muted">{t('transcript.off.noDaily')}</p>{/if}
    <Button variant="ai" icon="sparkle" disabled={busy || !canStart} onclick={() => change('on')}>{t('transcript.off.turnOn')}</Button>
    <p class="small">{t('transcript.off.note')}</p>
  {:else}
    {#if state === 'on'}
      <p class="muted">{call.transcribing ? t(notes ? 'transcript.on.textNotes' : 'transcript.on.text') : t('transcript.on.starting')}</p>
    {/if}
    <ol class="lines" aria-label={t('transcript.list')} aria-live="polite">
      {#each store.lines.slice(state === 'paused' ? -1 : -30) as line (line.id)}
        {@const marks = notes ? (line.marks ?? []) : []}
        <li>
          <span class="who">{t(`transcript.speaker.${line.speaker}`)} · {clock(line.startedMs)}</span>
          <span>{#each markedParts(line.text, marks) as part}{#if part.kind}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
            {#each markKinds(marks) as kind}<span class="tag">{t(`transcript.mark.${kind}`)}</span>{/each}</span>
        </li>
      {:else}
        <li class="muted">{t('transcript.on.empty')}</li>
      {/each}
    </ol>
    {#if state === 'paused'}
      <p class="paused">{t('transcript.paused.text', { time: formatTime(pausedAt ?? new Date(), lang()) })}</p>
      <div class="actions"><Button variant="ai" icon="play" disabled={busy || !canStart} onclick={() => change('on')}>{t('transcript.resume')}</Button></div>
    {:else}
      <div class="actions">
        <Button variant="secondary" icon="pause" disabled={busy} onclick={() => change('paused')}>{t('transcript.pause')}</Button>
        <Button variant="ghost" disabled={busy} onclick={() => change('off')}>{t('transcript.turnOff')}</Button>
      </div>
    {/if}
  {/if}
  {#if errorKey}<Notice tone="danger">{t(errorKey)}</Notice>{/if}
</section>

<style>
  .card { padding: var(--space-4); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 10px; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-body); font-weight: 700; }
  .state { font-size: var(--fs-xs); color: var(--muted); }
  p { margin: 0; line-height: 1.45; }
  .title { font-weight: 600; }
  .muted { color: var(--muted); font-size: var(--fs-note); }
  .small { color: var(--muted); font-size: var(--fs-xs); }
  .lines { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; max-height: 480px; overflow-y: auto; }
  .lines li { display: flex; flex-direction: column; gap: 2px; font-size: var(--fs-note); line-height: 1.45; }
  mark { background: var(--ai-soft); color: inherit; border-radius: 4px; padding: 0 3px; }
  .tag { display: inline-block; margin-left: 6px; padding: 1px 8px; border-radius: var(--radius-pill); background: var(--ai-soft); color: var(--ai); font-size: var(--fs-xs); font-weight: 700; }
  .who { font-size: var(--fs-xs); color: var(--muted); font-weight: 600; }
  .paused { padding: 10px var(--space-3); border-radius: var(--radius-m); background: var(--warn-bg); color: var(--warn-text); font-size: var(--fs-note); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
