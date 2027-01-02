<script>
  // New password by the link (ClientResetNew; also the lawyer's reset). Rules are shown as you type.
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import PasswordRules from '#lib/components/shared/PasswordRules.svelte';

  /**
   * @type {{ email: string, token?: string, showLogoutOthers?: boolean, action?: string, button?: 'primary' | 'strong',
   *   form: { error?: string, fields?: Record<string, string> } | null }}
   *   showLogoutOthers: the client screen has «log out on all other devices» (always done, so it stays ticked)
   */
  let { email, token, showLogoutOthers = true, action, button = 'primary', form } = $props();
  const { t } = useI18n();
  let password = $state('');
  let repeat = $state('');
  let busy = $state(false);
  const fields = $derived(form?.fields ?? {});
  const err = (name) => (fields[name] ? t(fields[name]) : undefined);
</script>

<AuthCard title={t('auth.reset.newTitle')} lead={email ? t('auth.reset.newFor', { email }) : undefined}>
  {#if form?.error && form.error !== 'FIELDS'}<FormMessage code={form.error} />{/if}
  <form method="POST" {action} class="form" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
    {#if token}<input type="hidden" name="token" value={token} />{/if}
    <input type="hidden" name="username" value={email} autocomplete="username" />
    <div class="group">
      <TextField label={t('auth.reset.newTitle')} name="password" type="password" size="l" autocomplete="new-password"
        bind:value={password} error={err('password')} required />
      <PasswordRules {password} {email} showFailed={!!fields.password} />
    </div>
    <TextField label={t('auth.repeatPassword')} name="repeat" type="password" size="l" autocomplete="new-password"
      bind:value={repeat} error={err('repeat')} required />
    {#if showLogoutOthers}<Checkbox label={t('auth.reset.logoutOthers')} checked disabled />{/if}
    <Button variant={button} size="l" type="submit" full disabled={busy}>{t('auth.reset.save')}</Button>
  </form>
</AuthCard>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .group { display: flex; flex-direction: column; gap: var(--space-2); }
</style>
