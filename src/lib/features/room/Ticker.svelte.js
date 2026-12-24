// One clock for the whole room page: «now» by the server clock, updated every second.
import { onDestroy } from 'svelte';

/** @param {() => number} offset server clock minus device clock, ms */
export function useNow(offset) {
  const now = $state({ value: Date.now() + offset() });
  const id = setInterval(() => (now.value = Date.now() + offset()), 1000);
  onDestroy(() => clearInterval(id));
  return now;
}
