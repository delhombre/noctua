import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  client: {},
  emptyStringAsUndefined: true,
  runtimeEnv: {
    JAMENDO_CLIENT_ID: process.env.JAMENDO_CLIENT_ID,
    NOCTUA_CACHE_TTL_SECONDS: process.env.NOCTUA_CACHE_TTL_SECONDS,
    NOCTUA_FALLBACK_TAGS: process.env.NOCTUA_FALLBACK_TAGS,
    NOCTUA_LIMIT: process.env.NOCTUA_LIMIT,
    NOCTUA_SHUFFLE: process.env.NOCTUA_SHUFFLE,
    NOCTUA_SITE_URL: process.env.NOCTUA_SITE_URL,
    NOCTUA_TAGS: process.env.NOCTUA_TAGS,
    REDIS_URL: process.env.REDIS_URL,
  },
  server: {
    JAMENDO_CLIENT_ID: z.string().default(""),
    NOCTUA_CACHE_TTL_SECONDS: z.coerce.number().int().min(0).max(600).default(60),
    NOCTUA_FALLBACK_TAGS: z.string().default("chill,sleep,study,focus,calm"),
    NOCTUA_LIMIT: z.coerce.number().int().min(1).max(50).default(10),
    NOCTUA_SHUFFLE: z.coerce.boolean().default(true),
    NOCTUA_SITE_URL: z.url().default("http://localhost:3004"),
    NOCTUA_TAGS: z.string().default("relaxation,ambient,lofi"),
    REDIS_URL: z.string().default(""),
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
