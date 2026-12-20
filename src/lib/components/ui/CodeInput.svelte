<script>
  // Code from e-mail, room code or authenticator code: one cell per digit.
  // Typing moves to the next cell, Backspace goes back, a pasted code fills all cells.
  // readonly: shows a code (e.g. the room code in the created-consultation dialog) without inputs.
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ length?: number, value?: string, label: string, invalid?: boolean, readonly?: boolean,
   *   name?: string, size?: 's' | 'l', oncomplete?: (code: string) => void }}
   */
  let { length = 6, value = $bindable(''), label, invalid = false, readonly = false, name, size = 'l', oncomplete } = $props();

  const { t } = useI18n();
  /** @type {HTMLInputElement[]} */
  const cells = $state([]);
  const digits = $derived(Array.from({ length }, (_, i) => value[i] ?? ''));

  function setDigit(i, d) {
    const arr = Array.from({ length }, (_, k) => value[k] ?? '');
    arr[i] = d;
    value = arr.join('').slice(0, length);
    if (value.length === length && !arr.includes('')) oncomplete?.(value);
  }

  function onInput(i, e) {
    const text = e.currentTarget.value.replace(/\D/g, '');
    if (text.length > 1) return fill(text);
    setDigit(i, text);
    e.currentTarget.value = text;
    if (text && i < length - 1) cells[i + 1]?.focus();
  }

  function onKey(i, e) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) cells[i - 1]?.focus();
    if (e.key === 'ArrowLeft' && i > 0) cells[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < length - 1) cells[i + 1]?.focus();
  }

  function fill(text) {
    value = text.replace(/\D/g, '').slice(0, length);
    cells[Math.min(value.length, length - 1)]?.focus();
    if (value.length === length) oncomplete?.(value);
  }
</script>

{#if readonly}
  <div class="show" role="img" aria-label="{label} {value}">
    {#each digits as d, i (i)}<span class="cell s">{d}</span>{/each}
  </div>
{:else}
  <fieldset>
    <legend>{label}</legend>
    <div class="grid" style:--n={length}>
      {#each digits as d, i (i)}
        <input
          bind:this={cells[i]} class="cell {size}" class:invalid type="text" inputmode="numeric" maxlength={length}
          autocomplete={i === 0 ? 'one-time-code' : 'off'} value={d}
          aria-label={t('ui.code.digit', { n: i + 1, total: length })} aria-invalid={invalid ? 'true' : undefined}
          oninput={(e) => onInput(i, e)} onkeydown={(e) => onKey(i, e)}
          onpaste={(e) => { e.preventDefault(); fill(e.clipboardData?.getData('text') ?? ''); }}
        />
      {/each}
    </div>
    {#if name}<input type="hidden" {name} {value} />{/if}
  </fieldset>
{/if}

<style>
  fieldset { margin: 0; padding: 0; border: 0; display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; }
  legend { padding: 0; margin-bottom: var(--space-2); font-size: var(--fs-note); font-weight: 600; }
  .grid { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 10px; max-width: calc(var(--n) * 72px); }
  .cell {
    width: 100%; text-align: center; border-radius: var(--radius-field); background: var(--field); color: var(--text);
    font-size: var(--fs-code); font-weight: 700; border: 1.5px solid var(--primary); padding: 0;
  }
  .cell.l { height: 60px; }
  .cell.s { height: var(--control-m); }
  .cell.invalid { border: 2px solid var(--danger); }
  .show { display: flex; gap: 6px; }
  .show .cell { width: 40px; display: flex; align-items: center; justify-content: center; border-radius: var(--radius-xs); background: var(--surface); }
</style>
