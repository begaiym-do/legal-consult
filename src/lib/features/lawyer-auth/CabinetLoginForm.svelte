<script>
  // Step 1 of the lawyer login (CabinetLogin): e-mail and password. «Remember me» ticks
  // «keep this device for 30 days» on the next step.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import LawyerAuthPanel from './LawyerAuthPanel.svelte';

  /** @type {{ form: { email?: string, remember?: boolean, error?: string, params?: Record<string, any> } | null }} */
  let { form } = $props();
  const { t } = useI18n();
  let busy = $state(false);
</script>

<LawyerAuthPanel title={t('lawyer.login.title')} lead={t('lawyer.login.lead')}>
  <FormMessage code={form?.error} params={form?.params} />
  <form method="POST" class="form" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
    <TextField label={t('auth.email')} name="email" type="email" size="l" autocomplete="username" required value={form?.email ?? ''} />
    <TextField label={t('auth.password')} name="password" type="password" size="l" autocomplete="current-password" required
      invalid={form?.error === 'WRONG_PASSWORD'} />
    <Checkbox name="remember" checked={form?.remember ?? true} label={t('lawyer.login.remember')} />
    <Button variant="strong" size="l" type="submit" full disabled={busy}>{t('nav.login')}</Button>
  </form>
  <a class="forgot" href="/cabinet/reset-password">{t('auth.forgot')}</a>
</LawyerAuthPanel>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .forgot { align-self: flex-start; font-size: var(--fs-note); font-weight: 600; color: var(--text); }
</style>
