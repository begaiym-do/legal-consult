<script>
  // Text input with label. type="password" adds a show/hide button. size: m (48 px, cabinet) or l (52 px, client).
  import Field from './Field.svelte';
  import Icon from './Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ label: string, value?: string, type?: string, name?: string, placeholder?: string, note?: string,
   *   hint?: string, error?: string, invalid?: boolean, size?: 'm' | 'l', autocomplete?: string, required?: boolean,
   *   disabled?: boolean, inputmode?: string, labelAside?: import('svelte').Snippet, [key: string]: unknown }}
   */
  let {
    label, value = $bindable(''), type = 'text', name, placeholder, note, hint, error, invalid = false, size = 'm',
    autocomplete, required = false, disabled = false, inputmode, labelAside, ...rest
  } = $props();

  const id = $props.id();
  const { t } = useI18n();
  let shown = $state(false);
  const describedBy = $derived(error ? `${id}-error` : hint ? `${id}-hint` : undefined);
</script>

<Field {id} {label} {note} {hint} {error} {labelAside}>
  <div class="box {size}" class:invalid={!!error || invalid}>
    <input
      {id} {name} {placeholder} {autocomplete} {required} {disabled} {inputmode}
      type={type === 'password' && shown ? 'text' : type}
      bind:value aria-invalid={error || invalid ? 'true' : undefined} aria-describedby={describedBy} {...rest}
    />
    {#if type === 'password'}
      <button type="button" class="eye" aria-label={shown ? t('ui.password.hide') : t('ui.password.show')} aria-pressed={shown} onclick={() => (shown = !shown)}>
        <Icon name={shown ? 'eyeOff' : 'eye'} />
      </button>
    {/if}
  </div>
</Field>

<style>
  .box {
    display: flex; border-radius: var(--radius-field); background: var(--field);
    border: 1px solid var(--line); overflow: hidden;
  }
  .box:focus-within { outline: 3px solid var(--focus); outline-offset: 1px; }
  .m { height: var(--control-m); }
  .l { height: var(--control-l); }
  .invalid { border: 2px solid var(--danger); }
  input {
    flex: 1 1 auto; min-width: 0; border: 0; padding: 0 14px; background: transparent;
    color: var(--text); font-size: var(--fs-body); outline: none;
  }
  input::placeholder { color: var(--muted); opacity: 0.8; }
  .eye { width: 48px; border: 0; background: transparent; color: var(--muted); display: flex; align-items: center; justify-content: center; cursor: pointer; }
</style>
