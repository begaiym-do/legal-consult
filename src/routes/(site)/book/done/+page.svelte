<script>
  // Booking confirmed (BookConfirmed): day and time, next steps, the account link and the agreement text.
  import business from '#config/business.js';
  import Button from '#lib/components/ui/Button.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import Slot from '#lib/slots/Slot.svelte';
  import { formatDate, formatNumber, formatPhone, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t, lang } = useI18n();
  const at = $derived(new Date(data.booking.startsAt));
  const steps = $derived([
    t('book.done.step1', { phone: formatPhone(data.booking.whatsapp) }),
    t('book.done.step2'),
    t('book.done.step3', { price: formatNumber(business.pricePerMinute) })
  ]);
</script>

<svelte:head><title>{t('book.done.title')}</title></svelte:head>

<div class="done">
  <img src="/illustration-scales.jpg" alt="" width="1600" height="1067" />
  <Chip tone="ok">{#snippet icon()}<Icon name="check" size={14} />{/snippet}{t('book.done.signed')}</Chip>
  <h1>{t('book.done.title')}</h1>

  <div class="when">
    <Icon name="calendar" size={28} />
    <div>
      <p class="day">{formatDate(at, lang())}, {formatTime(at, lang())}</p>
      <p class="sub">{t('book.done.when', { minutes: data.booking.minutes })}</p>
    </div>
  </div>

  <section class="next" aria-labelledby="next-title">
    <h2 id="next-title">{t('book.done.next')}</h2>
    <ol>{#each steps as s, i (i)}<li><span class="n">{i + 1}</span><span>{s}</span></li>{/each}</ol>
  </section>

  <Slot name="booking.confirmed" enabled={data.ai} props={{ data: data.confirmedSlot, token: data.token }} />

  <div class="actions">
    {#if data.signedIn}
      <Button variant="primary" size="l" href="/account">{t('book.done.toAccount')}</Button>
    {:else}
      <Button variant="primary" size="l" href={`/signup?from=${encodeURIComponent(data.token)}`}>{t('book.done.account')}</Button>
    {/if}
    <Button variant="outline" size="l" href="/agreement">{t('book.done.agreement')}</Button>
  </div>
  {#if !data.signedIn}<p class="hint">{t('book.done.accountHint')}</p>{/if}
</div>

<style>
  .done { width: 100%; max-width: 720px; margin: 0 auto; padding: var(--space-6) var(--space-5) var(--space-7); box-sizing: border-box; display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-4); }
  img { display: block; width: 100%; max-width: 680px; height: auto; border-radius: var(--radius-xl); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); }
  .when { width: 100%; box-sizing: border-box; display: flex; gap: var(--space-4); align-items: center; padding: var(--space-4) var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); color: var(--primary); }
  .when p { margin: 0; color: var(--text); }
  .day { font-size: var(--fs-h3); font-weight: 700; }
  .sub { font-size: var(--fs-small); color: var(--muted) !important; }
  .next { width: 100%; }
  h2 { margin: 0 0 var(--space-3); font-family: var(--font-serif); font-size: var(--fs-h2-s); }
  ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: var(--space-3); }
  li { display: flex; gap: var(--space-3); align-items: flex-start; }
  .n { flex: none; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--primary-soft); color: var(--primary); font-weight: 700; font-size: var(--fs-small); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  .hint { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  @media (max-width: 600px) { .done { padding: var(--space-5) var(--space-3); } .actions { width: 100%; flex-direction: column; } }
</style>
