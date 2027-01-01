<script>
  // "Consultation ended" (End): the document card, length and the lawyer, link to the client's cabinet.
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import Slot from '#lib/slots/Slot.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ room: any, ai?: string[] }} ai: AI features the server allowed for the end screen */
  let { room, ai = [] } = $props();
  const { t, tp } = useI18n();
</script>

{#snippet plain()}
<section class="end">
  <span class="badge"><Icon name="check" size={32} /></span>
  <h1>{t('room.done.title')}</h1>
  {#if room.docUrl}
    <p class="lead">{t('room.done.text')}</p>
    <div class="doc">
      <span class="icon"><Icon name="file" size={24} /></span>
      <div class="text">
        <span class="name">{room.topic}</span>
        <span class="meta">{t('room.done.docMeta', { n: room.laws.length })}</span>
      </div>
      <Button variant="primary" href={room.docUrl} target="_blank" rel="noopener noreferrer">{t('consultations.openDoc')}</Button>
    </div>
  {/if}
  <div class="facts">
    <div class="fact"><span class="label">{t('consultations.form.duration')}</span><span class="value">{tp('room.duration', room.billedMinutes ?? 0)}</span></div>
    <div class="fact"><span class="label">{t('room.done.lawyer')}</span><span class="value">{room.lawyerName}</span></div>
  </div>
  <a class="account" href="/account">{t('book.done.toAccount')}</a>
</section>
{/snippet}

<!-- stage 9: with the summary feature the slot shows AI page 4; otherwise (and until it loads) the usual end -->
<Slot name="room.end" enabled={ai} props={{ room, fallback: plain }}>{@render plain()}</Slot>

<style>
  .end { width: min(100%, 640px); margin: 0 auto; padding: var(--space-7) var(--space-4); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center; }
  .badge { width: 80px; height: 80px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); display: flex; align-items: center; justify-content: center; }
  h1 { margin: 0; font-size: 44px; }
  .lead { margin: 0; font-size: var(--fs-lead-s); color: var(--muted); }
  .doc { width: 100%; box-sizing: border-box; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); padding: 20px; border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); text-align: left; }
  .icon { width: 52px; height: 52px; border-radius: var(--radius-m); background: var(--primary-soft); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .text { flex: 1 1 200px; min-width: 0; display: flex; flex-direction: column; }
  .name { font-weight: 600; overflow-wrap: anywhere; }
  .meta { font-size: var(--fs-small); color: var(--muted); }
  .facts { width: 100%; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-3); text-align: left; }
  .fact { padding: 14px var(--space-4); border-radius: var(--radius-m); background: var(--surface-2); display: flex; flex-direction: column; }
  .fact .label { font-size: var(--fs-small); color: var(--muted); }
  .fact .value { font-weight: 600; }
  .account { color: var(--primary); font-weight: 600; font-size: var(--fs-note); min-height: var(--tap-min); display: inline-flex; align-items: center; }
  @media (max-width: 600px) { h1 { font-size: var(--fs-h1-s); } }
</style>
