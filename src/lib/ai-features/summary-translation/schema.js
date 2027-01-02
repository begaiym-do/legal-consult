// Answer of summary-translation (zod): the summary and every step in Kyrgyz, in the same order.
import { z } from 'zod';

export const responseSchema = z.object({
  summary: z.string().min(1).max(2000),
  steps: z.array(z.object({ title: z.string().min(1).max(240), note: z.string().max(450), when: z.string().max(80).nullable() })).max(8)
});
