<script>
  // Save button (sketch approved 2026-12-29): the server checks the fields first (?/check), then,
  // if clients still pay by the old requisites, the warning, then a fresh authenticator code (?/save).
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import StepUpCodeDialog from '#lib/components/shared/StepUpCodeDialog.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ payload: string, affected: number, stage: 'checked' | 'codeError' | '' , codeError?: string }}
   * stage: what the last answer of the server was: fields are fine, or the code was wrong.
   */
  let { payload, affected, stage, codeError } = $props();
  const { t, tp } = useI18n();
  let warning = $state(false);
  let asking = $state(false);
  let busy = $state(false);
  let code = $state('');
  /** @type {HTMLFormElement | undefined} */
  let saveForm = $state();

  // fields are fine → the warning (if anybody still pays) or straight the code; a wrong code → the code again
  $effect(() => {
    if (stage === 'checked') {
      if (affected > 0) warning = true;
      else asking = true;
    } else if (stage === 'codeError') asking = true;
  });

  const done = () => async ({ update }) => {
    await update({ reset: false });
    busy = false;
  };

  /** @param {string} c */
  async function confirm(c) {
    code = c;
    busy = true;
    asking = false;
    await tick();
    saveForm?.requestSubmit();
  }
</script>

<form method="POST" action="?/check" class="bar" use:enhance={() => { busy = true; return done(); }}>
  <input type="hidden" name="requisites" value={payload} />
  <Button variant="strong" size="l" type="submit" disabled={busy}>{t('requisites.save')}</Button>
  <p class="hint">{t('requisites.saveHint')}</p>
</form>

<form method="POST" action="?/save" bind:this={saveForm} hidden use:enhance={done}>
  <input type="hidden" name="requisites" value={payload} />
  <input type="hidden" name="code" value={code} />
</form>

<Modal bind:open={warning} title={t('requisites.change.title')} width={560}>
  <Notice tone="warn" icon="alert">{tp('requisites.change.text', affected, { count: affected })}</Notice>
  {#snippet actions()}
    <Button variant="strong" size="l" full onclick={() => { warning = false; asking = true; }}>{t('requisites.change.go')}</Button>
    <Button variant="secondary" full onclick={() => (warning = false)}>{t('requisites.change.back')}</Button>
  {/snippet}
</Modal>

<StepUpCodeDialog bind:open={asking} action={t('requisites.stepUpAction')} error={codeError} {busy} onsubmit={confirm} />

<style>
  .bar { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4); }
  .hint { margin: 0; color: var(--muted); font-size: var(--fs-small); flex: 1 1 260px; }
</style>
