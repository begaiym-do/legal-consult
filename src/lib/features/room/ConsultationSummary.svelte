<script>
  // Grey card «initials · topic · today, 18:00 (Bishkek time) · 60 minutes · lawyer …» (RoomCode, Waiting).
  import site from '#config/site.js';
  import Avatar from '#lib/components/ui/Avatar.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatDate, formatTime, initials, relativeDay } from '#lib/logic/format.js';

  /** @type {{ topic: string | null, startsAt: string, durationMinutes: number }} */
  let { topic, startsAt, durationMinutes } = $props();
  const { t, tp, lang } = useI18n();
  const lawyer = $derived(site.lawyerName[lang()] ?? site.lawyerName.ru);
  const when = $derived.by(() => {
    const d = new Date(startsAt);
    const time = formatTime(d, lang());
    const rel = relativeDay(d);
    return rel ? t(`room.when.${rel}`, { time }) : t('room.when.date', { date: formatDate(d, lang()), time });
  });
</script>

<div class="summary">
  <Avatar initials={initials(lawyer)} />
  <div class="text">
    {#if topic}<span class="topic">{topic}</span>{/if}
    <span class="meta">{when} {t('room.when.tz')} · {tp('room.duration', durationMinutes)} · {t('room.lawyer', { name: lawyer })}</span>
  </div>
</div>

<style>
  .summary { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4) 18px; border-radius: var(--radius-card-s); background: var(--bg); border: 1px solid var(--line); }
  .text { display: flex; flex-direction: column; line-height: 1.3; }
  .topic { font-weight: 600; font-size: var(--fs-body); }
  .meta { font-size: var(--fs-small); color: var(--muted); }
</style>
