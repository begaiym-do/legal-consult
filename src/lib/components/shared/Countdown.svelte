<script>
  // Time left until a moment, as «m:ss», inside a text key with {wait}: the lock text,
  // the resend text. bind:left gives the seconds left to the parent.
  import { onDestroy } from 'svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ until: string | number | Date, key?: string, left?: number, hidden?: boolean }} */
  let { until, key, left = $bindable(0), hidden = false } = $props();
  const { t } = useI18n();

  const end = $derived(new Date(until).getTime());
  const tick = () => (left = Math.max(0, Math.ceil((end - Date.now()) / 1000)));
  $effect(() => { tick(); });
  const timer = setInterval(tick, 1000);
  onDestroy(() => clearInterval(timer));

  const wait = $derived(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
</script>

{#if !hidden && key}{t(key, { wait })}{/if}
