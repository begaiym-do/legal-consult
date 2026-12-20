<script>
  // Settings → Security: the login in two steps is always on for the lawyer (spec 3.7), so the page shows the devices.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import DeviceList from '#lib/features/lawyer-auth/DeviceList.svelte';
  import SecurityTips from '#lib/features/lawyer-auth/SecurityTips.svelte';
  import TwoFactorSetup from '#lib/features/lawyer-auth/TwoFactorSetup.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
  const adding = $derived(form?.enroll ?? null);
</script>

<svelte:head><title>{t('cabinet.nav.settings')} · {t('settings.tab.security')}</title></svelte:head>

<section class="card" aria-labelledby="sec-title">
  <div class="head">
    <div>
      <h2 id="sec-title">{t('security.title')}</h2>
      <p class="lead">{t('security.onLead')}</p>
    </div>
    <Chip tone="ok">{#snippet icon()}<Icon name="check" size={14} />{/snippet}{t('security.on')}</Chip>
  </div>

  {#if form?.added}<Notice tone="ok">{t('security.added')}</Notice>{/if}
  {#if form?.removed}<Notice tone="ok">{t('security.removed')}</Notice>{/if}
  {#if form?.error && !form?.removing && !adding}<FormMessage code={form.error} params={form.params} context="lawyer" />{/if}

  <DeviceList devices={data.devices} {form} />

  {#if adding}
    <TwoFactorSetup enroll={adding} action="?/confirm" submit={t('security.add')} {form}>
      {#snippet cancel()}<Button variant="ghost" href="/cabinet/settings/security">{t('ui.cancel')}</Button>{/snippet}
    </TwoFactorSetup>
  {:else}
    <form method="POST" action="?/add" use:enhance>
      <Button variant="outline" type="submit" icon="plus">{t('security.add')}</Button>
    </form>
  {/if}
</section>

<SecurityTips />

<style>
  .card {
    padding: var(--space-5) var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--line);
    display: flex; flex-direction: column; gap: var(--space-4);
  }
  .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: var(--space-3); }
  h2 { margin: 0 0 var(--space-1); font-family: var(--font-serif); font-size: var(--fs-h2); font-weight: 700; }
  .lead { margin: 0; color: var(--muted); }
  form { margin: 0; }
  @media (max-width: 600px) { .card { padding: var(--space-4); } }
</style>
