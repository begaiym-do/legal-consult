<script>
  // One icon from icons.js. Decorative by default (aria-hidden); pass label for a meaningful icon.
  import { icons } from './icons.js';

  /** @type {{ name: keyof typeof icons, size?: number, stroke?: number, label?: string }} */
  let { name, size = 20, stroke = 1.9, label } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={stroke}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden={label ? undefined : 'true'}
  role={label ? 'img' : undefined}
  aria-label={label}
  focusable="false"
>
  {#each icons[name] ?? [] as d (d)}<path {d} />{/each}
</svg>

<style>
  svg { flex-shrink: 0; display: block; }
</style>
