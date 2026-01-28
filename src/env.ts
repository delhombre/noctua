import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    JAMENDO_CLIENT_ID: z.string().default(""),
    REDIS_URL: z.string().default(""),
    NOCTUA_SITE_URL: z.url().default("http://localhost:3004"),
    NOCTUA_TAGS: z.string().default("relaxation,ambient,lofi"),
    NOCTUA_FALLBACK_TAGS: z.string().default("chill,sleep,study,focus,calm"),
    NOCTUA_LIMIT: z.coerce.number().int().min(1).max(50).default(10),
    NOCTUA_SHUFFLE: z.coerce.boolean().default(true),
    NOCTUA_CACHE_TTL_SECONDS: z.coerce.number().int().min(0).max(600).default(60),
  },
  client: {},
  runtimeEnv: {
    JAMENDO_CLIENT_ID: process.env.JAMENDO_CLIENT_ID,
    REDIS_URL: process.env.REDIS_URL,
    NOCTUA_SITE_URL: process.env.NOCTUA_SITE_URL,
    NOCTUA_TAGS: process.env.NOCTUA_TAGS,
    NOCTUA_FALLBACK_TAGS: process.env.NOCTUA_FALLBACK_TAGS,
    NOCTUA_LIMIT: process.env.NOCTUA_LIMIT,
    NOCTUA_SHUFFLE: process.env.NOCTUA_SHUFFLE,
    NOCTUA_CACHE_TTL_SECONDS: process.env.NOCTUA_CACHE_TTL_SECONDS,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
