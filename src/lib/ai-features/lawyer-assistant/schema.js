// Answer of lawyer-assistant (zod). refs point only to ids from the data the server gave (checked in server.js).
import { z } from 'zod';

export const responseSchema = z.object({
  text: z.string().min(1).max(1500),
  refs: z.array(z.object({
    kind: z.enum(['consultation', 'document', 'payments', 'law']),
    id: z.string().max(12).nullable()
  })).max(4),
  draft: z.object({
    kind: z.enum(['message', 'clause']),
    text: z.string().min(1).max(1500),
    client: z.string().max(20).nullable()
  }).nullable()
});
