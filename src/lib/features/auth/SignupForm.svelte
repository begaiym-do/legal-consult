<script>
  import business, { emailExample } from '#config/business.js';
  // Step 1 of the signup (ClientSignup, ClientSignupErrors). Errors at each field; what was typed stays.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import PhoneField from '#lib/components/ui/PhoneField.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import ConsentCheckbox from '#lib/components/shared/ConsentCheckbox.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import PasswordRules from '#lib/components/shared/PasswordRules.svelte';

  /**
   * @type {{ privacyVersion: number, form: { values?: Record<string, string>, fields?: Record<string, string>,
   *   error?: string, params?: Record<string, any> } | null }}
   */
  let { privacyVersion, form } = $props();
  const { t } = useI18n();
  const values = $derived(form?.values ?? {});
  const fields = $derived(form?.fields ?? {});
  let email = $state('');
  let password = $state('');
  let repeat = $state('');
  let busy = $state(false);
  $effect(() => { email = values.email ?? ''; });
  const hints = $derived({ prefix: business.phoneCountryCode, example: emailExample });
  const err = (name) => (fields[name] ? t(fields[name], hints) : undefined);
  const count = $derived(Object.keys(fields).length);
</script>

<AuthCard step={`${t('auth.step', { n: 1 })} · ${t('auth.signup.stepName')}`} title={t('auth.signup.title')} lead={t('auth.signup.lead')}>
  <FormMessage code={form?.error} params={form?.error === 'FIELDS' ? { count } : form?.params} />
  <form method="POST" class="form" novalidate use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; password = ''; repeat = ''; }; }}>
    <TextField label={t('auth.signup.name')} name="name" size="l" autocomplete="name" value={values.name ?? ''} error={err('name')} required />
    <PhoneField label={t('auth.signup.whatsapp')} name="whatsapp" size="l" value={values.whatsapp ?? ''} error={err('whatsapp')} required />
    <div class="group">
      <TextField label={t('auth.email')} name="email" type="email" size="l" autocomplete="email" bind:value={email}
        hint={t('auth.signup.emailHint')} error={fields.email === 'auth.error.emailTaken' ? undefined : err('email')}
        invalid={!!fields.email} required />
      {#if fields.email === 'auth.error.emailTaken'}
        <p class="taken">{t('auth.error.emailTaken')} <a href="/login">{t('auth.signup.emailTakenLogin')}</a>
          {t('auth.signup.emailTakenOr')} <a href="/reset">{t('auth.signup.emailTakenReset')}</a>.</p>
      {/if}
    </div>
    <div class="group">
      <TextField label={t('auth.password')} name="password" type="password" size="l" autocomplete="new-password"
        bind:value={password} error={err('password')} required />
      <PasswordRules {password} {email} showFailed={!!fields.password} />
    </div>
    <TextField label={t('auth.repeatPassword')} name="repeat" type="password" size="l" autocomplete="new-password"
      bind:value={repeat} error={err('repeat')} required />
    <ConsentCheckbox name="consent" version={privacyVersion} error={err('consent')}>
      {t('auth.signup.consentBefore')}{' '}<a href="/privacy" target="_blank" rel="noopener">{t('auth.signup.consentLink')}</a>{' '}{t('auth.signup.consentAfter')}
    </ConsentCheckbox>
    <Button variant="primary" size="l" type="submit" full disabled={busy}>{t('auth.signup.submit')}</Button>
  </form>
  <p class="other">{t('auth.signup.haveAccount')} <a href="/login">{t('nav.login')}</a></p>
</AuthCard>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .group { display: flex; flex-direction: column; gap: var(--space-2); }
  .taken { margin: 0; font-size: var(--fs-small); color: var(--danger); font-weight: 500; }
  .other { margin: 0; text-align: center; font-size: var(--fs-note); color: var(--muted); }
</style>
