// Answer of intake-helper (zod). An answer that does not match is no answer (spec 4.7.4).
import { z } from 'zod';
import business from '#config/business.js';

export const responseSchema = z.object({
  shortVersion: z.string().min(1).max(business.problemMaxLength),
  questions: z.array(z.object({
    text: z.string().min(1).max(150),
    options: z.array(z.string().min(1).max(40)).max(5)
  })).max(3),
  topic: z.string().min(1).max(60)
});
