<script>
  // Step 2: code from the letter (ClientLoginCode, ClientLoginCodeWrong, ClientSignupVerify).
  // Two forms: the code (action ?/check) and «send the code again» (action ?/resend, not more than once a minute).
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import business from '#config/business.js';
  import Button from '#lib/components/ui/Button.svelte';
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import CodeInput from '#lib/components/ui/CodeInput.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import AuthCard from '#lib/components/shared/AuthCard.svelte';
  import Countdown from '#lib/components/shared/Countdown.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';

  /**
   * @type {{ step: string, title: string, lead: string, submit: string, token: string, resendAt?: string | null,
   *   remember?: boolean | null, back: { href: string, label: string }, footer: string,
   *   form: { error?: string, params?: Record<string, any>, resendAt?: string } | null }}
   *   remember: null — no checkbox (signup), true/false — the checkbox and its start value
   */
  let { step, title, lead, submit, token, resendAt = null, remember = null, back, footer, form } = $props();
  const { t } = useI18n();
  let code = $state('');
  let busy = $state(false);
  let left = $state(0);
  /** @type {HTMLFormElement | undefined} */
  let codeForm = $state();
  const nextResend = $derived(form?.resendAt ?? form?.params?.retryAfter ?? resendAt);
  const after = () => async ({ update }) => { await update({ reset: false }); busy = false; code = ''; };
  // The token stays in the address, so the page still knows the pending step after an answer.
  const action = (name) => `?t=${encodeURIComponent(token)}&/${name}`;
  async function submitWhenFull() {
    await tick();
    codeForm?.requestSubmit();
  }
</script>

<AuthCard {step} {title} {lead}>
  <FormMessage code={form?.error} params={form?.params} context="code" />
  <form method="POST" action={action('check')} class="form" bind:this={codeForm} use:enhance={() => { busy = true; return after(); }}>
    <input type="hidden" name="t" value={token} />
    <CodeInput length={business.emailCodeDigits} label={t('auth.codeLabel')} name="code" bind:value={code}
      invalid={form?.error === 'WRONG_CODE'} oncomplete={submitWhenFull} />
    {#if remember !== null}<Checkbox name="remember" label={t('auth.remember30')} checked={remember} />{/if}
    <Button variant="primary" size="l" type="submit" full disabled={busy}>{submit}</Button>
  </form>
  <div class="row">
    <form method="POST" action={action('resend')} use:enhance={() => after()}>
      <input type="hidden" name="t" value={token} />
      <Button variant="ghost" type="submit" disabled={left > 0}>
        {#if nextResend && left > 0}
          <Countdown until={nextResend} bind:left key="auth.resendIn" />
        {:else}
          {#if nextResend}<Countdown until={nextResend} bind:left hidden />{/if}
          {t('auth.resend')}
        {/if}
      </Button>
    </form>
    <a class="back" href={back.href}>{back.label}</a>
  </div>
  <p class="footer">{footer}</p>
</AuthCard>

<style>
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }
  .row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-3); }
  .row form { margin: 0; }
  .back { font-size: var(--fs-note); font-weight: 600; min-height: var(--tap-min); display: inline-flex; align-items: center; }
  .footer { margin: 0; font-size: var(--fs-small); color: var(--muted); }
</style>
