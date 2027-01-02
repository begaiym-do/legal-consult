// Answer of law-hints (zod): up to 3 cards (act, what it is about, link) and words for the search by hand.
import { z } from 'zod';

export const responseSchema = z.object({
  cards: z.array(z.object({
    title: z.string().min(1).max(200),
    about: z.string().max(240),
    url: z.string().min(1).max(500)
  })).max(3),
  keywords: z.array(z.string().min(1).max(60)).max(5)
});
