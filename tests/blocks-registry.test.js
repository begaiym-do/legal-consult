// Blocks for simple pages: the names promised in spec 5.6 exist and each one is a real component file.
import { describe, expect, it } from 'vitest';
import { blocks, blockNames } from '../src/lib/components/blocks/registry.js';

describe('blocks registry', () => {
  it('has the five starting blocks', () => {
    expect(blockNames.sort()).toEqual(['book-button', 'contacts', 'how-it-works', 'price', 'room-code-hint']);
  });

  it('every block loads a component', async () => {
    for (const name of blockNames) {
      const mod = await blocks[name]();
      expect(typeof mod.default).toBe('function');
    }
  });
});
