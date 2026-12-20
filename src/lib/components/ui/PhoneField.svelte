<script>
  // WhatsApp number: fixed country code from config/business.js and the local number.
  import Field from './Field.svelte';
  import business from '#config/business.js';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ label: string, value?: string, name?: string, placeholder?: string, hint?: string, error?: string,
   *   size?: 'm' | 'l', required?: boolean, [key: string]: unknown }}
   */
  let { label, value = $bindable(''), name, placeholder = '555 123 456', hint, error, size = 'm', required = false, ...rest } = $props();

  const id = $props.id();
  const { t } = useI18n();
</script>

<Field {id} {label} {hint} {error}>
  <div class="box {size}" class:invalid={!!error}>
    <span class="code" title={t('ui.phone.country', { code: business.phoneCountryCode })}>{business.phoneCountryCode}</span>
    <input
      {id} {name} {placeholder} {required} type="tel" inputmode="tel" autocomplete="tel-national" bind:value
      aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...rest}
    />
  </div>
</Field>

<style>
  .box { display: flex; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); overflow: hidden; }
  .box:focus-within { outline: 3px solid var(--focus); outline-offset: 1px; }
  .m { height: var(--control-m); }
  .l { height: var(--control-l); }
  .invalid { border: 2px solid var(--danger); }
  .code {
    display: flex; align-items: center; padding: 0 12px; border-right: 1px solid var(--line);
    background: var(--surface-2); color: var(--text); font-size: var(--fs-body); font-weight: 500;
  }
  input { flex: 1 1 auto; min-width: 0; border: 0; padding: 0 14px; background: transparent; color: var(--text); font-size: var(--fs-body); outline: none; }
</style>
