<script>
  // Links of the phone app in the page head, only while the app is switched on (config/features.js).
  import { onMount } from 'svelte';
  import { dev } from '$app/env';
  import features from '#config/features.js';
  import { setupServiceWorker } from './register.js';
  import css from '../../../styles/tokens.css?raw';
  import { tokenColor } from './colors.js';

  const theme = tokenColor(css, 'bk-primary');
  onMount(() => { setupServiceWorker(dev).catch(() => {}); });
</script>

<svelte:head>
  {#if features.installApp}
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <meta name="theme-color" content={theme} />
  {/if}
</svelte:head>
