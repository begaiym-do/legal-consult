<script>
  // AI page 4 (AiSummary) in the room.end slot: 'Consultation ended' with the summary — or sketch D
  // 'Summary is being prepared' until the lawyer sends it. The data comes from /room/[id]/summary (the server shows a
  // summary only once it is sent, only to this client); the page asks again after a room signal or every minute.
  // Nothing to show (no summary and none coming): the usual end screen (fallback).
  import { onMount } from 'svelte';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import { formatDate } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';
  import ClientSide from './ClientSide.svelte';
  import ClientSummary from './ClientSummary.svelte';

  /** @type {{ room: any, fallback: import('svelte').Snippet }} */
  let { room, fallback } = $props();
  const { t, tp, lang } = useI18n();
  /** @type {{ summary: any, payment: any } | null} */
  let data = $state(null);
  let loaded = $state(false);

  async function load() {
    try {
      const res = await fetch(`/room/${room.slug}/summary`, { headers: { accept: 'application/json' } });
      if (res.ok) data = await res.json();
    } catch {
      // keep what is on screen
    }
    loaded = true;
  }

  onMount(() => {
    load();
    const timer = setInterval(() => { if (data?.summary?.state === 'pending') load(); }, 60000);
    return () => clearInterval(timer);
  });
  // a room signal (the lawyer sent it) changes serverNow in the room state: ask again
  let seen = '';
  $effect(() => {
    const now = room.serverNow;
    if (seen && now !== seen && data?.summary?.state === 'pending') load();
    seen = now;
  });
</script>

{#if !loaded || !data?.summary}
  {@render fallback()}
{:else}
  <div class="end">
    <div class="title">
      <h1>{t('room.done.title')}</h1>
      <p class="meta">{t('summary.client.meta', { minutes: tp('room.duration', room.billedMinutes ?? 0), lawyer: room.lawyerName, date: room.endedAt ? formatDate(new Date(room.endedAt), lang()) : '' })}</p>
    </div>
    <div class="columns">
      <div class="left">
        {#if data.summary.state === 'sent'}
          <ClientSummary summary={data.summary} calendarUrl="/room/{room.slug}/calendar.ics" />
        {:else}
          <section class="card" role="status">
            <AiBadge text={t('summary.client.badgePending')} />
            <h2>{t('summary.client.pendingTitle')}</h2>
            <p>{t('summary.client.pendingText')}</p>
            <p class="note">{t('summary.client.pendingNote')}</p>
          </section>
        {/if}
      </div>
      <div class="right"><ClientSide {room} summary={data.summary} payment={data.payment} /></div>
    </div>
  </div>
{/if}

<style>
  .end { width: min(100%, 1180px); margin: 0 auto; padding: var(--space-6) var(--space-5); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-5); }
  h1 { margin: 0; font-size: 40px; }
  .meta { margin: 4px 0 0; color: var(--muted); }
  .columns { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
  .left { flex: 3 1 480px; min-width: 0; }
  .right { flex: 2 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 20px; }
  .card { padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-3); align-items: flex-start; }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .card p { margin: 0; }
  .note { width: 100%; box-sizing: border-box; padding: var(--space-3); border-radius: var(--radius-m); background: var(--surface-2); color: var(--muted); font-size: var(--fs-note); }
  @media (max-width: 600px) {
    .end { padding: var(--space-5) var(--space-3); }
    h1 { font-size: var(--fs-h1-s); }
    .left, .right { flex-basis: 100%; }
  }
  @media print { .right { display: none; } .end { padding: 0; } }
</style>
