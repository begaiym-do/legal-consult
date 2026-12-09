// Shared blocks that a simple page can insert with a [[block:name]] line (spec 5.6).
// New block: a file in this folder + an entry here + an example in /dev/components + a line in docs/EDITING.md.
// Blocks arrive in stage 1: how-it-works, price, book-button, room-code-hint, contacts.

/** @type {Record<string, () => Promise<{ default: import('svelte').Component }>>} */
export const blocks = {};

/** Names of all blocks — used by check:content. */
export const blockNames = Object.keys(blocks);
