<script>
  // Room header (Main / Phone): logo, topic, timer, the other person, language. On a phone: name + timer + language.
  import Brand from '#lib/components/layout/Brand.svelte';
  import LanguageSwitch from '#lib/components/layout/LanguageSwitch.svelte';
  import Avatar from '#lib/components/ui/Avatar.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatPhone, initials } from '#lib/logic/format.js';
  import RoomTimer from './RoomTimer.svelte';

  /** @type {{ room: any, now: number }} */
  let { room, now } = $props();
  const { t } = useI18n();
  const lawyer = $derived(room.role === 'lawyer');
  const otherName = $derived(lawyer ? room.clientName : room.lawyerName);
  const otherRole = $derived(lawyer ? t('room.role.client', { phone: formatPhone(room.clientWhatsapp) }) : t('room.role.lawyer'));
  const timer = $derived({
    startedAt: room.startedAt, endedAt: room.endedAt, now, durationMinutes: room.durationMinutes, pricePerMinute: room.pricePerMinute
  });
</script>

<header class="head">
  <div class="brand"><Brand href={lawyer ? '/cabinet' : '/'} /></div>
  <span class="sep" aria-hidden="true"></span>
  <div class="topic">
    <span class="label">{t('room.header.topic')}</span>
    <span class="value">{room.topic}</span>
  </div>
  <div class="wide-timer"><RoomTimer {...timer} /></div>
  <div class="other">
    <Avatar initials={initials(otherName)} />
    <div class="who">
      <span class="name">{otherName}</span>
      <span class="phone-timer"><RoomTimer {...timer} compact /></span>
      <span class="role">{otherRole}</span>
    </div>
  </div>
  <LanguageSwitch />
</header>

<style>
  .head { display: flex; flex-wrap: wrap; align-items: center; gap: 20px; padding: 14px var(--space-5); background: var(--surface); border-bottom: 1px solid var(--line); }
  .sep { width: 1px; height: 36px; background: var(--line); }
  .topic { flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
  .label { font-size: var(--fs-xs); color: var(--muted); }
  .value { font-size: var(--fs-lead-s); font-weight: 600; overflow-wrap: anywhere; }
  .other { display: flex; align-items: center; gap: 10px; }
  .who { display: flex; flex-direction: column; line-height: 1.25; }
  .name { font-size: var(--fs-note); font-weight: 600; }
  .role { font-size: var(--fs-xs); color: var(--muted); }
  .phone-timer { display: none; }
  @media (max-width: 900px) {
    .head { gap: var(--space-3); padding: var(--space-3) var(--space-4); }
    .brand, .sep, .topic, .wide-timer, .role { display: none; }
    .other { flex: 1 1 auto; min-width: 0; }
    .phone-timer { display: inline; }
  }
</style>
