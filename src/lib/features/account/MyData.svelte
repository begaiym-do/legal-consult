<script>
  // The client's own data (ClientAccount): how we address the client, the WhatsApp number and the agreement text.
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatPhone } from '#lib/logic/format.js';

  /** @type {{ name: string, whatsapp: string | null }} */
  let { name, whatsapp } = $props();
  const { t } = useI18n();
</script>

<aside class="data" aria-labelledby="data-t">
  <h2 id="data-t">{t('account.data.title')}</h2>
  <div class="item"><span class="label">{t('account.data.name')}</span><span class="value">{name}</span></div>
  {#if whatsapp}
    <div class="item"><span class="label">{t('account.data.whatsapp')}</span><span class="value">{formatPhone(whatsapp)}</span></div>
  {/if}
  <p class="hint">{t('account.data.hint')}</p>
  <a class="link" href="/agreement" target="_blank" rel="noopener"><Icon name="file" size={18} />{t('account.data.agreement')}</a>
</aside>

<style>
  .data {
    flex: 1 1 300px; min-width: 0; padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface);
    border: 1px solid var(--line); display: flex; flex-direction: column; gap: 14px;
  }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-lead); font-weight: 700; }
  .item { display: flex; flex-direction: column; gap: 2px; }
  .label { font-size: var(--fs-small); color: var(--muted); }
  .value { font-size: var(--fs-body); font-weight: 600; overflow-wrap: anywhere; }
  .hint { margin: 0; font-size: var(--fs-small); color: var(--muted); }
  .link { min-height: var(--tap-min); display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--fs-note); font-weight: 600; color: var(--text); text-decoration: none; }
</style>
