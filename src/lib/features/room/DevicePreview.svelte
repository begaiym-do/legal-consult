<script>
  // "how the lawyer sees you" (Waiting): own camera picture and a microphone level, right in the browser.
  // Nothing is sent anywhere; the camera is released when the screen closes.
  import { onMount } from 'svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  const { t } = useI18n();
  const BARS = 5;
  /** @type {HTMLVideoElement | undefined} */
  let video = $state();
  /** @type {MediaStream | null} */
  let stream = null;
  let state = $state(/** @type {'idle' | 'on' | 'denied'} */ ('idle'));
  let camera = $state(true);
  let mic = $state(true);
  let level = $state(0);
  /** @type {AudioContext | null} */
  let audio = null;
  let frame = 0;

  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    } catch {
      state = 'denied';
      return;
    }
    state = 'on';
    if (video) video.srcObject = stream;
    meter(stream);
  }

  /** @param {MediaStream} s */
  function meter(s) {
    try {
      audio = new AudioContext();
      const analyser = audio.createAnalyser();
      analyser.fftSize = 256;
      audio.createMediaStreamSource(s).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const read = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        level = mic ? Math.min(BARS, Math.round(avg / 12)) : 0;
        frame = requestAnimationFrame(read);
      };
      read();
    } catch {
      level = 0;
    }
  }

  /** @param {'video' | 'audio'} kind @param {boolean} on */
  function setTracks(kind, on) {
    for (const track of stream?.getTracks() ?? []) if (track.kind === kind) track.enabled = on;
  }

  $effect(() => setTracks('video', camera));
  $effect(() => setTracks('audio', mic));
  $effect(() => { if (video && stream && state === 'on') video.srcObject = stream; });

  onMount(() => {
    if (navigator.mediaDevices?.getUserMedia) start();
    else state = 'denied';
    return () => {
      cancelAnimationFrame(frame);
      audio?.close();
      for (const track of stream?.getTracks() ?? []) track.stop();
    };
  });
</script>

<section class="preview" aria-labelledby="preview-title">
  <div class="screen">
    {#if state === 'on' && camera}
      <!-- svelte-ignore a11y_media_has_caption -->
      <video bind:this={video} autoplay muted playsinline></video>
    {:else}
      <Icon name="user" size={44} />
    {/if}
  </div>
  <div class="side">
    <h2 id="preview-title">{t('room.wait.preview')}</h2>
    {#if state === 'denied'}
      <p class="denied" role="alert">{t('room.wait.denied')}</p>
    {:else}
      <ul>
        <li class:off={!camera}><Icon name={camera ? 'check' : 'close'} size={18} />{t(camera ? 'room.wait.cameraOn' : 'room.wait.cameraOff')}</li>
        <li class:off={!mic}>
          <Icon name={mic ? 'check' : 'close'} size={18} /><span class="grow">{t(mic ? 'room.wait.micOn' : 'room.wait.micOff')}</span>
          <span class="bars" aria-hidden="true">
            {#each Array(BARS) as _, i (i)}<span class:lit={i < level} style:height="{6 + i * 3}px"></span>{/each}
          </span>
        </li>
      </ul>
      <div class="buttons">
        <button type="button" aria-pressed={mic} disabled={state !== 'on'} onclick={() => (mic = !mic)}><Icon name="mic" size={18} />{t('room.control.mic')}</button>
        <button type="button" aria-pressed={camera} disabled={state !== 'on'} onclick={() => (camera = !camera)}><Icon name="video" size={18} />{t('room.control.camera')}</button>
      </div>
    {/if}
  </div>
</section>

<style>
  .preview { display: flex; flex-wrap: wrap; gap: var(--space-4); padding: var(--space-4); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); }
  .screen { width: 168px; height: 126px; flex-shrink: 0; border-radius: var(--radius-m); background: var(--video); color: var(--video-icon); display: flex; align-items: center; justify-content: center; overflow: hidden; }
  video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
  .side { flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column; gap: var(--space-2); }
  h2 { margin: 0; font-size: var(--fs-name); }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--fs-note); }
  li { display: flex; align-items: center; gap: var(--space-2); color: var(--text); }
  li :global(svg) { color: var(--accent); }
  li.off :global(svg) { color: var(--muted); }
  .grow { flex: 1 1 auto; }
  .bars { display: flex; gap: 3px; align-items: flex-end; height: 18px; }
  .bars span { width: 4px; border-radius: 2px; background: var(--line); }
  .bars span.lit { background: var(--accent); }
  .denied { margin: 0; font-size: var(--fs-note); color: var(--warn-text); background: var(--warn-bg); border: 1px solid var(--warn-line); border-radius: var(--radius-m); padding: 10px var(--space-3); }
  .buttons { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: auto; }
  .buttons button { min-height: var(--tap-min); padding: 0 14px; border: 1px solid var(--line); border-radius: var(--radius-field); background: var(--surface); color: var(--text); display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--fs-note); font-weight: 500; cursor: pointer; }
  .buttons button[aria-pressed='false'] { background: var(--surface-2); color: var(--muted); }
  .buttons button:disabled { color: var(--muted); cursor: not-allowed; }
</style>
