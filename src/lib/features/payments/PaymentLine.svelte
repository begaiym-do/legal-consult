<script>
  // One line of a payment list (Payments, PaymentsUnpaid): code, client and consultation, amount and a note,
  // then a label. Only inline elements: the line also sits inside a button.
  /**
   * @type {{ code: string, codeLabel: string, client: string, sub: string, due: string, dueSub?: string,
   *   chip?: import('svelte').Snippet }}
   */
  let { code, codeLabel, client, sub, due, dueSub = '', chip } = $props();
</script>

<span class="line">
  <span class="code"><span class="label">{codeLabel}</span><span class="value">{code}</span></span>
  <span class="who"><span class="name">{client}</span><span class="sub">{sub}</span></span>
  <span class="due"><span class="sum">{due}</span>{#if dueSub}<span class="sub">{dueSub}</span>{/if}</span>
  {#if chip}{@render chip()}{/if}
</span>

<style>
  .line { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); width: 100%; }
  .code { width: 110px; display: flex; flex-direction: column; line-height: 1.2; }
  .label { font-size: var(--fs-xs); color: var(--muted); font-weight: 500; }
  .value { font-size: var(--fs-h3); font-weight: 700; letter-spacing: 0.04em; font-variant-numeric: tabular-nums; }
  .who { flex: 1 1 160px; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
  .name, .sum { font-size: var(--fs-name); font-weight: 600; }
  .sum { font-weight: 700; font-variant-numeric: tabular-nums; }
  .sub { font-size: var(--fs-small); color: var(--muted); }
  .due { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.35; }
</style>
