<script>
  // Three steps of turning on the login in two steps (CabinetSettingsSecurity): install the app, scan the QR code
  // (or type the key), enter the first code. Used on /cabinet/login/setup and for «add a device».
  // The key goes back with the code, so after a wrong code the same QR code stays (a new one would cancel it).
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import business from '#config/business.js';
  import { externalLinks } from '#config/security.js';
  import Button from '#lib/components/ui/Button.svelte';
  import CodeInput from '#lib/components/ui/CodeInput.svelte';
  import QrCode from '#lib/components/ui/QrCode.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ enroll: { factorId: string, qr: string, secret: string }, action: string, submit: string,
   *   form: { error?: string, params?: Record<string, any> } | null, cancel?: import('svelte').Snippet }}
   */
  let { enroll, action, submit, form, cancel } = $props();
  const { t } = useI18n();
  let code = $state('');
  let busy = $state(false);
  /** @type {HTMLFormElement | undefined} */
  let codeForm = $state();
  // Groups of 4 characters are easier to type by hand.
  const secretGroups = $derived(enroll.secret.match(/.{1,4}/g)?.join(' ') ?? enroll.secret);
  async function submitWhenFull() {
    await tick();
    codeForm?.requestSubmit();
  }
</script>

<ol class="steps">
  <li>
    <span class="num" aria-hidden="true">1</span>
    <div class="body">
      <h3>{t('security.install.title')}</h3>
      <p>{t('security.install.text')}</p>
      <div class="stores">
        <a href={externalLinks.authenticatorIos} target="_blank" rel="noopener noreferrer">{t('security.install.ios')}</a>
        <a href={externalLinks.authenticatorAndroid} target="_blank" rel="noopener noreferrer">{t('security.install.android')}</a>
      </div>
    </div>
  </li>
  <li>
    <span class="num" aria-hidden="true">2</span>
    <div class="body scan">
      <div class="scan-text">
        <h3>{t('security.scan.title')}</h3>
        <p>{t('security.scan.text')}</p>
        <p class="small">{t('security.scan.manual')}</p>
        <code class="secret">{secretGroups}</code>
      </div>
      <figure>
        <QrCode src={enroll.qr} alt={t('security.scan.qrAlt')} size={160} />
        <figcaption>{t('security.scan.caption')}</figcaption>
      </figure>
    </div>
  </li>
  <li>
    <span class="num" aria-hidden="true">3</span>
    <div class="body">
      <FormMessage code={form?.error} params={form?.params} context="lawyer" />
      <form method="POST" {action} class="form" bind:this={codeForm}
        use:enhance={() => { busy = true; return async ({ result, update }) => { await update({ reset: false, invalidateAll: result.type !== 'failure' }); busy = false; code = ''; }; }}>
        <input type="hidden" name="factorId" value={enroll.factorId} />
        <input type="hidden" name="secret" value={enroll.secret} />
        <input type="hidden" name="qr" value={enroll.qr} />
        <CodeInput length={business.authenticatorDigits} label={t('stepUp.label')} name="code" bind:value={code}
          invalid={form?.error === 'WRONG_CODE'} oncomplete={submitWhenFull} />
        <p class="small">{t('security.code.hint')}</p>
        <div class="actions">
          <Button variant="strong" size="l" type="submit" disabled={busy || code.length !== business.authenticatorDigits}>{submit}</Button>
          {#if cancel}{@render cancel()}{/if}
        </div>
      </form>
    </div>
  </li>
</ol>

<style>
  .steps { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; }
  li { display: flex; gap: var(--space-4); padding: 20px 0; border-top: 1px solid var(--line); }
  .num {
    flex-shrink: 0; width: 32px; height: 32px; border-radius: var(--radius-pill); background: var(--strong); color: var(--on-strong);
    display: inline-flex; align-items: center; justify-content: center; font-size: var(--fs-small); font-weight: 700;
  }
  .body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: var(--space-2); }
  h3 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-body); font-weight: 700; padding-top: var(--space-1); }
  p { margin: 0; color: var(--muted); }
  .small { font-size: var(--fs-small); }
  .stores { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-1); }
  .stores a {
    min-height: var(--tap-min); padding: 0 var(--space-4); border-radius: var(--radius-field); background: var(--surface-2);
    border: 1px solid var(--line); display: inline-flex; align-items: center; font-size: var(--fs-note); font-weight: 600;
    color: var(--text); text-decoration: none;
  }
  .scan { flex-direction: row; flex-wrap: wrap; justify-content: space-between; gap: var(--space-4); }
  .scan-text { flex: 1 1 260px; display: flex; flex-direction: column; gap: var(--space-2); }
  .secret {
    align-self: flex-start; padding: var(--space-2) var(--space-3); border-radius: var(--radius-xs); background: var(--surface-2);
    font-family: var(--font-mono); font-size: var(--fs-note); letter-spacing: 0.08em; word-break: break-all;
  }
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: var(--space-2); }
  figcaption { font-size: var(--fs-xs); color: var(--muted); }
  .form { margin: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
</style>
