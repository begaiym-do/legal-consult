<script>
  // Forgotten password (ClientReset, ClientResetSent): e-mail → «check your e-mail». The answer is the same
  // whether such a cabinet exists or not.
  import { enhance } from '$app/forms';
  import business, { emailExample } from '#config/business.js';
  import Button from '#lib/components/ui/Button.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import Countdown from '#lib/components/shared/Countdown.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';

  /**
   * @type {{ form: { email?: string, masked?: string, sent?: boolean, resendAt?: string, error?: string,
   *   params?: Record<string, any> } | null, loginHref?: string, action?: string, lead?: string,
   *   button?: 'primary' | 'strong' }}
   *   action, lead, button: for the lawyer's reset (/cabinet/reset-password)
   */
  let { form, loginHref = '/login', action, lead, button = 'primary' } = $props();
  const { t } = useI18n();
  let busy = $state(false);
  let left = $state(0);
  let changing = $state(false);
  const sent = $derived(!!form?.sent && !changing);
  const done = () => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; changing = false; }; };
</script>

{#if sent}
  <AuthCard badge="mail" title={t('auth.reset.sentTitle')} lead={t('auth.reset.sentLead', { email: form?.masked ?? '' })}>
    <FormMessage code={form?.error} params={form?.params} />
    <p class="note">{t('auth.reset.sentValidity', { hours: business.passwordResetHours })} {t('auth.spamHint')}</p>
    <div class="row">
      <form method="POST" {action} use:enhance={done}>
        <input type="hidden" name="email" value={form?.email ?? ''} />
        <Button variant="ghost" type="submit" disabled={left > 0 || busy}>
          {#if form?.resendAt && left > 0}<Countdown until={form.resendAt} bind:left key="auth.reset.sendAgainIn" />
          {:else}{#if form?.resendAt}<Countdown until={form.resendAt} bind:left hidden />{/if}{t('auth.reset.sendAgain')}{/if}
        </Button>
      </form>
      <button type="button" class="link" onclick={() => (changing = true)}>{t('auth.reset.otherEmail')}</button>
    </div>
  </AuthCard>
{:else}
  <AuthCard title={t('auth.reset.title')} lead={lead ?? t('auth.reset.lead')}>
    <FormMessage code={form?.error} params={form?.params} />
    <form method="POST" {action} class="form" use:enhance={done}>
      <TextField label={t('auth.email')} name="email" type="email" size="l" autocomplete="email" required
        placeholder={emailExample} value={form?.email ?? ''} />
      <Button variant={button} size="l" type="submit" full disabled={busy}>{t('auth.reset.submit')}</Button>
    </form>
    <p class="other">{t('auth.reset.remembered')} <a href={loginHref}>{t('nav.login')}</a></p>
  </AuthCard>
{/if}

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .note { margin: 0; font-size: var(--fs-note); color: var(--muted); }
  .row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-3); }
  .row form { margin: 0; }
  .link { border: 0; background: none; padding: 0; min-height: var(--tap-min); color: var(--primary); font: inherit; font-size: var(--fs-note); font-weight: 600; text-decoration: underline; cursor: pointer; }
  .other { margin: 0; text-align: center; font-size: var(--fs-note); color: var(--muted); }
</style>
