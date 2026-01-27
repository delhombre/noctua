import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    JAMENDO_CLIENT_ID: z.string().default(""),
    REDIS_URL: z.string().default(""),
    NOCTUA_SITE_URL: z.url().default("http://localhost:3004"),
    NOCTUA_TAGS: z.string().default("relaxation,ambient,lofi"),
    NOCTUA_LIMIT: z.coerce.number().int().min(1).max(50).default(10),
    NOCTUA_SHUFFLE: z.coerce.boolean().default(true),
  },
  client: {},
  runtimeEnv: {
    JAMENDO_CLIENT_ID: process.env.JAMENDO_CLIENT_ID,
    REDIS_URL: process.env.REDIS_URL,
    NOCTUA_SITE_URL: process.env.NOCTUA_SITE_URL,
    NOCTUA_TAGS: process.env.NOCTUA_TAGS,
    NOCTUA_LIMIT: process.env.NOCTUA_LIMIT,
    NOCTUA_SHUFFLE: process.env.NOCTUA_SHUFFLE,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
