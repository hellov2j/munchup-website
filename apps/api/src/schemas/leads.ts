import { z } from 'zod';

export const leadSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9][0-9\s-]{8,16}$/),
    email: z.string().trim().email().max(120).nullable().optional(),
    interest: z.enum(['catering', 'collab', 'launch', 'general']),
    message: z.string().trim().max(600).optional(),
    consent: z.literal(true),
    /** Honeypot: real people leave it empty. */
    company: z.string().max(0).optional(),
    /** Timestamp (ms) set when the form rendered; submissions faster than 2s are bots. */
    renderedAt: z.number().int().positive(),
  })
  .strict();

export type Lead = z.infer<typeof leadSchema>;

export const eventSchema = z
  .object({
    name: z.string().max(40),
    meta: z.record(z.string()).optional(),
  })
  .strict();
