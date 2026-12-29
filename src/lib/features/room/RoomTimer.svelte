<script>
  // "24:15 of 60:00" with a bar and the current cost "now: 1 200 som" (spec 3.2). Counted from the
  // server time (startedAt, and the clock offset the page got with the state), never from this device alone.
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatMoney } from '#lib/logic/format.js';
  import { costFor } from '#lib/logic/pricing.js';
  import { elapsedMs, formatClock, progress } from '#lib/logic/room-clock.js';

  /** @type {{ startedAt: string | null, endedAt?: string | null, now: number, durationMinutes: number, pricePerMinute: number, compact?: boolean }} */
  let { startedAt, endedAt = null, now, durationMinutes, pricePerMinute, compact = false } = $props();
  const { t } = useI18n();
  const ms = $derived(elapsedMs(startedAt, endedAt, 0, now));
  const total = $derived(formatClock(durationMinutes * 60000));
  const elapsed = $derived(formatClock(ms));
</script>

{#if compact}
  <span class="compact" aria-label={t('room.timer.label', { elapsed, total })}>{elapsed} {t('room.timer.of', { total })}</span>
{:else}
  <div class="timer" role="timer" aria-label={t('room.timer.label', { elapsed, total })}>
    <Icon name="clock" size={20} />
    <div class="body">
      <span class="clock">{elapsed} <span class="of">{t('room.timer.of', { total })}</span></span>
      <span class="bar"><span style:width="{progress(ms, durationMinutes) * 100}%"></span></span>
      <span class="cost">{t('room.timer.cost', { amount: formatMoney(costFor(ms, pricePerMinute)) })}</span>
    </div>
  </div>
{/if}

<style>
  .timer { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-4); border-radius: var(--radius-m); background: var(--surface-2); color: var(--muted); }
  .body { display: flex; flex-direction: column; gap: var(--space-1); }
  .clock { color: var(--text); font-size: var(--fs-body); font-weight: 600; font-variant-numeric: tabular-nums; }
  .of { font-weight: 400; color: var(--muted); }
  .bar { display: block; width: 120px; height: 4px; border-radius: 2px; background: var(--line); }
  .bar span { display: block; height: 4px; border-radius: 2px; background: var(--primary); }
  .cost { font-size: var(--fs-xs); color: var(--muted); font-variant-numeric: tabular-nums; }
  .compact { font-size: var(--fs-small); color: var(--muted); font-variant-numeric: tabular-nums; }
</style>
