<script>
  // A document as in the mockup (AiDraftReview, AiSummary): serif text by lines, [gaps] in violet.
  import { documentParts } from '#lib/logic/summary.js';

  /** @type {{ text: string }} */
  let { text } = $props();
  const parts = $derived(documentParts(text));
</script>

<div class="doc">{#each parts as p}{#if p.gap}<mark>{p.text}</mark>{:else}{p.text}{/if}{/each}</div>

<style>
  .doc { white-space: pre-wrap; overflow-wrap: anywhere; font-family: var(--font-serif); font-size: var(--fs-body); line-height: 1.7; color: var(--text); }
  mark { background: var(--ai-soft); color: var(--ai); border-radius: 4px; padding: 0 4px; }
  @media print { mark { background: none; color: inherit; border-bottom: 1px dotted currentColor; } }
</style>
