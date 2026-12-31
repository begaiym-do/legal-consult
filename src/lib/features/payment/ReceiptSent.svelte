<script>
  // Receipt sent (PaySent), and payment confirmed once the lawyer has confirmed it.
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatDate, formatMoney, formatPaymentCode, formatTime } from '#lib/logic/format.js';

  /**
   * @type {{ status: string, amount: number, code: string, fileName: string | null, submittedAt: string | null,
   *   mailed: boolean, docUrl: string | null }}
   */
  let { status, amount, code, fileName, submittedAt, mailed, docUrl } = $props();
  const { t, lang } = useI18n();
  const done = $derived(status === 'confirmed' || status === 'paid_no_receipt');
  const at = $derived(submittedAt ? new Date(submittedAt) : null);
</script>

<section class="sent">
  <span class="badge"><Icon name="check" size={32} /></span>
  <h1>{t(done ? 'pay.confirmed.title' : 'pay.sent.title')}</h1>
  <p class="lead">{done ? t('pay.confirmed.lead') : t(mailed ? 'pay.sent.lead' : 'pay.sent.leadSaved')}</p>
  {#if fileName}
    <div class="file">
      <span class="icon"><Icon name="image" size={24} /></span>
      <div class="text">
        <span class="name">{fileName}</span>
        <span class="meta">{t('pay.sent.meta', { amount: formatMoney(amount), code: formatPaymentCode(code), day: at ? formatDate(at, lang()) : '', time: at ? formatTime(at, lang()) : '' })}</span>
      </div>
    </div>
  {/if}
  {#if !done}
    <div class="next"><Icon name="lock" /><span>{t('pay.sent.next')}</span></div>
  {/if}
  <div class="actions">
    {#if done}
      <Button variant="primary" size="l" full href="/book">{t('cta.book')}</Button>
    {:else}
      <Button variant="primary" size="l" full href="/account">{t('book.done.toAccount')}</Button>
    {/if}
    {#if docUrl}
      <Button variant="secondary" size="l" full href={docUrl} target="_blank" rel="noopener noreferrer">{t('pay.sent.openDoc')}</Button>
    {/if}
  </div>
</section>

<style>
  .sent { width: min(100%, 600px); margin: 0 auto; padding: var(--space-7) var(--space-4); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center; }
  .badge { width: 80px; height: 80px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); display: flex; align-items: center; justify-content: center; }
  h1 { margin: 0; font-size: 44px; }
  .lead { margin: 0; font-size: var(--fs-lead-s); color: var(--muted); }
  .file { width: 100%; box-sizing: border-box; display: flex; align-items: center; gap: var(--space-4); padding: 18px 20px; border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); text-align: left; }
  .icon { width: 48px; height: 48px; border-radius: var(--radius-m); background: var(--primary-soft); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .text { min-width: 0; display: flex; flex-direction: column; }
  .name { font-weight: 600; overflow-wrap: anywhere; }
  .meta { font-size: var(--fs-small); color: var(--muted); }
  .next { width: 100%; box-sizing: border-box; display: flex; align-items: center; gap: var(--space-3); padding: 18px 20px; border-radius: var(--radius-l); background: var(--accent-soft); color: var(--text); font-weight: 600; text-align: left; }
  .next :global(svg) { color: var(--accent); flex-shrink: 0; }
  .actions { width: 100%; display: flex; flex-direction: column; gap: var(--space-2); }
  @media (max-width: 600px) { h1 { font-size: var(--fs-h1-s); } }
</style>
