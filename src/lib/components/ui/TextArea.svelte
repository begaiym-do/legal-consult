<script>
  // Multi-line text with label and an optional counter «178 / 300».
  import Field from './Field.svelte';

  /**
   * @type {{ label: string, value?: string, name?: string, placeholder?: string, rows?: number,
   *   maxlength?: number, counter?: boolean, note?: string, hint?: string, error?: string, required?: boolean, [key: string]: unknown }}
   */
  let {
    label, value = $bindable(''), name, placeholder, rows = 5, maxlength, counter = false, note, hint, error,
    required = false, ...rest
  } = $props();

  const id = $props.id();
</script>

<Field {id} {label} {note} {hint} {error}>
  <textarea
    {id} {name} {placeholder} {rows} {maxlength} {required} bind:value class:invalid={!!error}
    aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...rest}
  ></textarea>
  {#if counter && maxlength}
    <span class="counter num" aria-live="polite">{value.length} / {maxlength}</span>
  {/if}
</Field>

<style>
  textarea {
    width: 100%; padding: 12px 14px; border-radius: var(--radius-field); border: 1px solid var(--line);
    background: var(--field); color: var(--text); font-size: var(--fs-body); line-height: 1.5; resize: vertical;
  }
  textarea.invalid { border: 2px solid var(--danger); }
  .counter { align-self: flex-end; font-size: var(--fs-xs); color: var(--muted); margin-top: -2px; }
</style>
