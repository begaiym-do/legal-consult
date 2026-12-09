// Shared blocks that a simple page can insert with a [[block:name]] line (spec 5.6).
// New block: a file in this folder + an entry here + an example in /dev/components + a line in docs/EDITING.md.

/** @type {Record<string, () => Promise<{ default: import('svelte').Component }>>} */
export const blocks = {
  'how-it-works': () => import('./HowItWorks.svelte'),
  price: () => import('./PriceLine.svelte'),
  'book-button': () => import('./BookButton.svelte'),
  'room-code-hint': () => import('./RoomCodeHint.svelte'),
  contacts: () => import('./Contacts.svelte')
};

/** Names of all blocks — used by check:content. */
export const blockNames = Object.keys(blocks);
