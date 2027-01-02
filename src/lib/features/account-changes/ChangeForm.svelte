<script>
  // Step 1 of the e-mail or password change (stage 11, sketch G): the current password and the new value.
  // The code from the letter is step 2 (the same code form as at the login).
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import PasswordRules from '#lib/components/shared/PasswordRules.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ kind: 'email' | 'password', email: string,
   *   form: { error?: string, params?: Record<string, any>, fields?: Record<string, string>, value?: string } | null }}
   */
  let { kind, email, form } = $props();
  const { t } = useI18n();
  let value = $state(kind === 'email' ? (form?.value ?? '') : '');
  let busy = $state(false);
  const fields = $derived(form?.fields ?? {});
  const err = (name) => (fields[name] ? t(fields[name], { example: 'name@example.com', attemptsLeft: form?.params?.attemptsLeft ?? '' }) : undefined);
  const secret = kind === 'password';
</script>

<AuthCard title={t(`change.${kind}.title`)} lead={t(`change.${kind}.lead`)}>
  {#if form?.error && form.error !== 'FIELDS' && !fields.current && !fields.value}
    <FormMessage code={form.error} params={form.params} />
  {/if}
  <form method="POST" action="?/start" class="form" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
    <input type="hidden" name="username" value={email} autocomplete="username" />
    {#if secret}
      <TextField label={t('change.current')} name="current" type="password" size="l" autocomplete="current-password" error={err('current')} required />
      <div class="group">
        <TextField label={t('change.password.new')} name="value" type="password" size="l" autocomplete="new-password"
          bind:value error={err('value')} required />
        <PasswordRules password={value} {email} showFailed={!!fields.value} />
      </div>
      <TextField label={t('auth.repeatPassword')} name="repeat" type="password" size="l" autocomplete="new-password" error={err('repeat')} required />
    {:else}
      <TextField label={t('change.email.new')} name="value" type="email" size="l" autocomplete="email" bind:value error={err('value')} required />
      <TextField label={t('change.current')} name="current" type="password" size="l" autocomplete="current-password" error={err('current')} required />
    {/if}
    <div class="row">
      <Button variant="strong" size="l" type="submit" disabled={busy}>{t('change.getCode')}</Button>
      <Button size="l" href="/account">{t('ui.cancel')}</Button>
    </div>
  </form>
</AuthCard>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .group { display: flex; flex-direction: column; gap: var(--space-2); }
  .row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  @media (max-width: 480px) { .row :global(.btn) { width: 100%; justify-content: center; } }
</style>
