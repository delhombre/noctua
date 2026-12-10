import { z } from "zod";

/** What a browser may ask for: a position in the catalogue and a small page. */
export const trackPageRequestSchema = z.object({
  limit: z.number().int().min(1).max(20),
  offset: z.number().int().min(0).max(10_000),
});

export type TrackPageRequest = z.infer<typeof trackPageRequestSchema>;
