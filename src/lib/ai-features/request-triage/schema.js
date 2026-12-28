// Answer of request-triage (zod). Debts and «repeat client» are never asked: they come from the database.
import { z } from 'zod';

export const responseSchema = z.object({
  urgent: z.boolean(),
  topic: z.string().min(1).max(40),
  points: z.array(z.string().min(1).max(160)).min(1).max(3),
  clarify: z.array(z.string().min(1).max(160)).max(4)
});
