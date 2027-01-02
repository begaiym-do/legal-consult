<script>
  // Personal cabinet of the client (ClientAccount, ClientAccountPending).
  import Button from '#lib/components/ui/Button.svelte';
  import EmptyState from '#lib/components/ui/EmptyState.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import AccountBanner from '#lib/features/account/AccountBanner.svelte';
  import ConsultationCard from '#lib/features/account/ConsultationCard.svelte';
  import MyData from '#lib/features/account/MyData.svelte';
  import BookButton from '#lib/components/blocks/BookButton.svelte';
  import { accountBanner, nextOf, pendingOf } from '#lib/logic/account.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
  const firstName = $derived(String(data.name).split(' ')[0]);
  const banner = $derived(data.failed ? null : accountBanner(data.consultations));
  const pending = $derived(pendingOf(data.consultations));
  const next = $derived(nextOf(data.consultations));
  const payFor = $derived(data.toPay ? data.consultations.find((c) => c.payment?.id === data.toPay?.id) ?? null : null);
</script>

<svelte:head><title>{t('account.title')}</title></svelte:head>

<section class="account">
  <div class="top">
    <h1>{t('account.hello', { name: firstName })}</h1>
    <form method="POST" action="/account/logout"><Button type="submit" icon="logout">{t('nav.logout')}</Button></form>
  </div>

  {#if data.changed}<Notice tone="ok" icon="check">{t(`change.done.${data.changed}`)}</Notice>{/if}

  {#if data.toPay}
    <AccountBanner kind="pay" pay={{ id: data.toPay.id, amount: data.toPay.amount, startsAt: payFor?.startsAt ?? null, code: payFor?.payment?.code ?? null }} />
  {:else if banner === 'pending'}
    <AccountBanner kind="pending" pending={pending ? { startsAt: pending.startsAt, code: String(pending.payment?.code) } : null} />
  {:else if banner === 'booked' && next}
    <AccountBanner kind="booked" booked={{ id: next.id, startsAt: next.startsAt }} />
  {:else if banner === 'open'}
    <AccountBanner kind="open" first={!data.consultations.some((c) => c.payment)} />
  {/if}

  <div class="cols">
    <div class="list">
      <h2>{t('account.list')}</h2>
      {#if data.failed}
        <Notice tone="warn">{t('account.failed')}</Notice>
      {:else if !data.consultations.length}
        <EmptyState title={t('account.empty.title')} text={t('account.empty.text')} image={false}><BookButton /></EmptyState>
      {:else}
        {#each data.consultations as c (c.id)}<ConsultationCard {c} />{/each}
      {/if}
    </div>
    <MyData name={data.name} whatsapp={data.whatsapp} email={data.email} />
  </div>
</section>

<style>
  .account {
    width: 100%; max-width: 1120px; margin: 0 auto; padding: var(--space-6) var(--space-5) var(--space-7);
    display: flex; flex-direction: column; gap: var(--space-5);
  }
  .top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }
  h1 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h1-s); line-height: 1.15; }
  form { margin: 0; }
  .cols { display: flex; flex-wrap: wrap; gap: var(--space-5); align-items: flex-start; }
  .list { flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); font-weight: 700; }
  @media (max-width: 600px) { .list { flex-basis: 100%; } }
</style>
