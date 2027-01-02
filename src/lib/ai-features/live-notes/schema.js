// Answer of live-notes (zod): marks in one phrase and at most one new fact.
import { z } from 'zod';

export const MARK_KINDS = ['date', 'amount', 'agreed'];

export const responseSchema = z.object({
  marks: z.array(z.object({ kind: z.enum(MARK_KINDS), text: z.string().max(80) })).max(4),
  fact: z.string().min(1).max(120).nullable()
});
