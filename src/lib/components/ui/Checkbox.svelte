<script>
  // Plain checkbox with a label on the right: «keep this device for 30 days»,
  // «remember me on this device». For consents with a version use shared/ConsentCheckbox.
  /** @type {{ label: string, name?: string, checked?: boolean, disabled?: boolean }} */
  let { label, name, checked = $bindable(false), disabled = false } = $props();
  const id = $props.id();
</script>

<label class="box" for={id}>
  <input {id} {name} {disabled} type="checkbox" bind:checked />
  <span>{label}</span>
</label>

<style>
  .box { display: flex; gap: 10px; align-items: center; min-height: var(--tap-min); font-size: var(--fs-note); cursor: pointer; }
  input { width: 20px; height: 20px; margin: 0; flex-shrink: 0; accent-color: var(--accent); }
</style>
