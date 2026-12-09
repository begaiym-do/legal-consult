// Shape of the AI answer (zod). The same schema validates the answer: invalid answer = no answer (spec 4.7).
import { z } from 'zod';

export const responseSchema = z.object({
  text: z.string().max(2000)
});
