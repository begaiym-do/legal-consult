<script>
  // Linked devices (CabinetSettingsSecurityOn). Unbinding asks for a fresh code first (StepUpCodeDialog);
  // the server checks the code and keeps the last device.
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import StepUpCodeDialog from '#lib/components/shared/StepUpCodeDialog.svelte';
  import { formatDate } from '#lib/logic/format.js';
  import { authMessage } from '#lib/components/shared/form-messages.js';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ devices: Array<{ id: string, name: string, createdAt: string }>,
   *   form: { removing?: string, error?: string, params?: Record<string, any> } | null }}
   */
  let { devices, form } = $props();
  const i18n = useI18n();
  const { t, lang } = i18n;
  /** @type {{ id: string, name: string } | null} */
  let target = $state(null);
  let open = $state(false);
  let busy = $state(false);
  /** @type {HTMLFormElement | undefined} */
  let removeForm = $state();
  let code = $state('');
  // After a wrong code the dialog opens again for the same device, with the error.
  $effect(() => {
    if (form?.removing && form.error) {
      target = devices.find((d) => d.id === form.removing) ?? null;
      open = !!target;
    }
  });
  const error = $derived(form?.removing && form.error ? authMessage(form.error, form.params, i18n, 'lawyer')?.text : undefined);
  /** @param {string} c */
  async function confirm(c) {
    code = c;
    busy = true;
    await tick();
    removeForm?.requestSubmit();
  }
</script>

<h3 class="label">{t('security.devices', { count: devices.length })}</h3>
<ul class="list">
  {#each devices as d (d.id)}
    <li>
      <Icon name="smartphone" size={22} />
      <div class="info">
        <span class="name">{d.name}</span>
        <span class="meta">{t('security.device.added', { date: formatDate(new Date(d.createdAt), lang()) })}</span>
      </div>
      <Button variant="secondary" onclick={() => { target = d; open = true; }}>{t('security.device.unbind')}</Button>
    </li>
  {/each}
</ul>

<form method="POST" action="?/remove" bind:this={removeForm} hidden
  use:enhance={() => async ({ update }) => { await update({ reset: false }); busy = false; }}>
  <input type="hidden" name="factorId" value={target?.id ?? ''} />
  <input type="hidden" name="code" value={code} />
</form>

{#if target}
  <StepUpCodeDialog bind:open action={t('security.device.unbindAction', { name: target.name })} {error} {busy} onsubmit={confirm} />
{/if}

<style>
  .label { margin: 0; font-family: var(--font-ui); font-size: var(--fs-small); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--muted); }
  .list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: var(--space-3); }
  li {
    display: flex; align-items: center; gap: var(--space-4); padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-m); background: var(--bg); border: 1px solid var(--line);
  }
  .info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
  .name { font-weight: 600; }
  .meta { font-size: var(--fs-small); color: var(--muted); }
  @media (max-width: 480px) {
    li { flex-wrap: wrap; }
    .info { flex-basis: calc(100% - 40px); }
  }
</style>
