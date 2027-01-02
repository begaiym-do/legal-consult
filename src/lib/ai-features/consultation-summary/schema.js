// Answer of consultation-summary (zod): the summary, up to 8 steps (date only if it was said), the template used,
// the document title and text. Unknown things stay as [пропуск] in square brackets.
import { z } from 'zod';

export const responseSchema = z.object({
  summary: z.string().min(1).max(1200),
  steps: z.array(z.object({
    title: z.string().min(1).max(160),
    note: z.string().max(300),
    due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
    when: z.string().max(40).nullable()
  })).max(8),
  template: z.string().max(40),
  documentTitle: z.string().max(200),
  document: z.string().max(12000)
});
