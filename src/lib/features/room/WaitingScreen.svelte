<script>
  // "The lawyer will join soon" (Waiting / WaitingKy): picture on the left, topic, camera check, a tip.
  // Nothing to press: the page notices the lawyer's entry by itself (RoomLive).
  import Avatar from '#lib/components/ui/Avatar.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatTime, initials } from '#lib/logic/format.js';
  import DevicePreview from './DevicePreview.svelte';

  /**
   * @type {{ room: any, extra?: import('svelte').Snippet<[any, () => void]>, onchanged?: () => void }}
   * extra(room, onchanged) — a block under the camera check (stage 8: consent to subtitles and transcription)
   */
  let { room, extra, onchanged = () => {} } = $props();
  const { t, tp, lang } = useI18n();
  const short = $derived(String(room.lawyerName).split(' ')[0]);
</script>

<div class="waiting">
  <div class="art"><img src="/illustration-scales.jpg" alt="" width="1600" height="1067" /></div>
  <section class="content">
    <div class="inner">
      <div class="who">
        <span class="ring"><Avatar initials={initials(room.lawyerName)} size={56} /></span>
        <div class="names">
          <span class="name">{room.lawyerName}</span>
          <span class="status">{t('room.wait.status')}</span>
        </div>
      </div>
      <h1>{t('room.wait.title')}</h1>
      <p class="lead">{t('room.wait.text', { name: short })}</p>
      <div class="topic">
        <span class="label">{t('consultations.form.topic')}</span>
        <span class="value">{room.topic}</span>
        <span class="label">{t('room.wait.when', { time: formatTime(new Date(room.startsAt), lang()), duration: tp('room.duration', room.durationMinutes) })}</span>
      </div>
      <DevicePreview />
      {@render extra?.(room, onchanged)}
      <p class="tip">{t('room.wait.tip')}</p>
    </div>
  </section>
</div>

<style>
  .waiting { flex: 1 1 auto; display: flex; flex-wrap: wrap; }
  .art { flex: 1 1 420px; min-height: 280px; background: var(--surface-2); display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .art img { width: 100%; height: 100%; object-fit: cover; }
  .content { flex: 1 1 520px; min-width: 0; box-sizing: border-box; padding: 40px 56px; display: flex; align-items: center; }
  .inner { width: 100%; max-width: 560px; display: flex; flex-direction: column; gap: 18px; }
  .who { display: flex; align-items: center; gap: 14px; }
  .ring { border-radius: 50%; box-shadow: 0 0 0 6px var(--surface-2); display: flex; }
  .names { display: flex; flex-direction: column; line-height: 1.3; }
  .name { font-weight: 600; font-size: var(--fs-lead-s); }
  .status { font-size: var(--fs-note); color: var(--muted); }
  h1 { margin: 0; font-size: 44px; line-height: 1.12; }
  .lead { margin: 0; font-size: var(--fs-name); color: var(--muted); }
  .topic { display: flex; flex-direction: column; gap: 2px; padding: var(--space-4) 20px; border-radius: var(--radius-card-s); background: var(--surface); border: 1px solid var(--line); }
  .topic .label { font-size: var(--fs-note); color: var(--muted); }
  .topic .value { font-weight: 600; font-size: var(--fs-lead-s); overflow-wrap: anywhere; }
  .tip { margin: 0; font-size: var(--fs-note); color: var(--muted); }
  @media (max-width: 600px) {
    .art { min-height: 180px; flex-basis: 100%; }
    .content { padding: var(--space-5) var(--space-4); }
    h1 { font-size: var(--fs-h1-s); }
    .lead { font-size: var(--fs-body); }
  }
</style>
