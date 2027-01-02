// Answer of live-captions (zod): the Kyrgyz text of one phrase.
import { z } from 'zod';

export const responseSchema = z.object({
  translation: z.string().min(1).max(5000)
});
