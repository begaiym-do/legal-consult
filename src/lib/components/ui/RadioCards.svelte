<script>
  // Choice of one option shown as cards (Settings → Connection: video on the site or Daily).
  /**
   * @type {{ legend: string, name: string, options: Array<{ value: string, title: string, hint?: string }>,
   *   value?: string, columns?: number, hideLegend?: boolean }}
   */
  let { legend, name, options, value = $bindable(), columns = 3, hideLegend = false } = $props();
</script>

<fieldset>
  <legend class:visually-hidden={hideLegend}>{legend}</legend>
  <div class="grid" style:--cols={columns}>
    {#each options as option (option.value)}
      <label class="card" class:on={value === option.value}>
        <input type="radio" {name} value={option.value} bind:group={value} />
        <span class="text">
          <span class="title">{option.title}</span>
          {#if option.hint}<span class="hint">{option.hint}</span>{/if}
        </span>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
  legend { padding: 0; margin-bottom: var(--space-2); font-size: var(--fs-note); font-weight: 600; }
  .grid { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
  .card {
    min-height: 88px; padding: 14px; border-radius: var(--radius-card-s); border: 1px solid var(--line);
    background: var(--field); display: flex; gap: 10px; align-items: flex-start; cursor: pointer;
  }
  .card.on { border: 2px solid var(--choice-on-border); background: var(--choice-on-bg); padding: 13px; }
  input { width: 20px; height: 20px; margin: 2px 0 0; flex-shrink: 0; }
  .text { display: flex; flex-direction: column; line-height: 1.35; }
  .title { font-weight: 700; }
  .hint { font-size: var(--fs-small); color: var(--muted); }
</style>
