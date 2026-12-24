// Answer of prep-checklist (zod): up to 6 papers, each in Russian and in Kyrgyz.
import { z } from 'zod';

const line = z.object({ title: z.string().min(1).max(120), hint: z.string().max(200) });
export const responseSchema = z.object({
  items: z.array(z.object({ ru: line, ky: line })).min(1).max(6)
});
