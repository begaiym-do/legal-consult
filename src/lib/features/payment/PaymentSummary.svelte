<script>
  // Amount due (PayUpload): the consultation, the lawyer, full minutes × price = total. On a phone: one short line (PayPhone).
  import site from '#config/site.js';
  import InfoRow from '#lib/components/ui/InfoRow.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatDate, formatMoney, formatTime } from '#lib/logic/format.js';

  /** @type {{ amount: number, consultation: { startsAt: string, minutes: number, pricePerMinute: number } }} */
  let { amount, consultation } = $props();
  const { t, lang } = useI18n();
  const at = $derived(new Date(consultation.startsAt));
</script>

<section class="card" aria-labelledby="due-title">
  <h2 id="due-title" class="wide">{t('pay.due.title')}</h2>
  <dl class="info wide">
    <InfoRow label={t('pay.due.consultation')} value="{formatDate(at, lang())}, {formatTime(at, lang())}" />
    <InfoRow label={t('room.done.lawyer')} value={site.lawyerName[lang()] ?? site.lawyerName.ru} />
    <InfoRow label={t('pay.due.minutes')} value={consultation.minutes} numeric />
    <InfoRow label={t('pay.due.price')} value={formatMoney(consultation.pricePerMinute)} numeric />
    <InfoRow label={t('pay.due.total')} value={formatMoney(amount)} total />
  </dl>
  <div class="narrow short">
    <div>
      <span class="line">{t('pay.due.short', { day: formatDate(at, lang()), minutes: consultation.minutes, price: formatMoney(consultation.pricePerMinute) })}</span>
      <span class="label">{t('pay.due.title')}</span>
    </div>
    <span class="sum">{formatMoney(amount)}</span>
  </div>
</section>

<style>
  .card { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line); }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .info { margin: 0; }
  .narrow { display: none; }
  .short { align-items: center; justify-content: space-between; gap: var(--space-3); }
  .short div { display: flex; flex-direction: column; }
  .line { font-size: var(--fs-small); color: var(--muted); }
  .label { font-weight: 600; }
  .sum { font-size: var(--fs-total); font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; }
  @media (max-width: 600px) {
    .card { padding: var(--space-4); }
    .wide { display: none; }
    .narrow { display: flex; }
  }
</style>
