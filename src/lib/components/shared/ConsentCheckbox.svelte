<script>
  // A separate consent with a link to its full text (spec 4.9). The page stores the version and time on the server.
  /**
   * @type {{ checked?: boolean, name: string, version: number, href?: string, linkText?: string,
   *   required?: boolean, error?: string, children: import('svelte').Snippet }}
   */
  let { checked = $bindable(false), name, version, href, linkText, required = false, error, children } = $props();
  const id = $props.id();
</script>

<div class="consent">
  <label for={id}>
    <input {id} {name} {required} type="checkbox" value={String(version)} bind:checked aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-error` : undefined} />
    <span>{@render children()}{#if href && linkText}{' '}<a {href} target="_blank" rel="noopener">{linkText}</a>{/if}</span>
  </label>
  {#if error}<span class="error" id="{id}-error">{error}</span>{/if}
</div>

<style>
  .consent { display: flex; flex-direction: column; gap: var(--space-1); }
  label { display: flex; gap: 10px; align-items: flex-start; min-height: var(--tap-min); font-size: var(--fs-note); line-height: 1.45; cursor: pointer; }
  input { width: 20px; height: 20px; margin: 1px 0 0; flex-shrink: 0; }
  .error { font-size: var(--fs-small); color: var(--danger); font-weight: 500; padding-left: 30px; }
</style>
