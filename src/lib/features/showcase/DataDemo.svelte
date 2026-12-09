<script>
  // Summary rows, copy fields and the QR code.
  import InfoRow from '#lib/components/ui/InfoRow.svelte';
  import CopyField from '#lib/components/ui/CopyField.svelte';
  import QrCode from '#lib/components/ui/QrCode.svelte';
  import business from '#config/business.js';
  import { formatMoney } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';
  import Section from './Section.svelte';

  const { t } = useI18n();
  const minutes = 47;
</script>

<Section id="data" title={t('showcase.section.data')}>
  <div class="demo-grid">
    <dl class="info">
      <InfoRow label={t('showcase.info.minutes')} value={minutes} numeric />
      <InfoRow label={t('showcase.info.total')} value={formatMoney(minutes * business.pricePerMinute)} total />
    </dl>
    <CopyField label={t('showcase.copy.link')} value="https://example.kg/r/7Q4K" size="l" />
    <QrCode src="/logo.png" alt={t('showcase.qr')} size={140} />
  </div>
</Section>
