<script>
  import BookButton from '#lib/components/blocks/BookButton.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { formatMoney } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
  const firstName = $derived(String(data.name).split(' ')[0]);
</script>

<svelte:head><title>{t('account.title')}</title></svelte:head>

<section class="account">
  <h1>{t('account.hello', { name: firstName })}</h1>
  {#if data.toPay}
    <div class="pay">
      <Notice tone="warn" icon="card">{t('account.toPay', { amount: formatMoney(data.toPay.amount) })}</Notice>
      <div><Button variant="primary" size="l" href="/pay/{data.toPay.id}">{t('book.locked.pay')}</Button></div>
    </div>
  {/if}
  <div class="actions">
    <BookButton />
    <form method="POST" action="/account/logout"><Button type="submit" icon="login">{t('nav.logout')}</Button></form>
  </div>
</section>

<style>
  .account { max-width: var(--text-max); margin: 0 auto; padding: var(--space-7) var(--space-5); display: flex; flex-direction: column; gap: var(--space-5); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
  form { margin: 0; }
  .pay { display: flex; flex-direction: column; gap: var(--space-3); }
</style>
