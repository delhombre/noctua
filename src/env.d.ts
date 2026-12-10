declare module "cloudflare:workers" {
  /** The variables and secrets of noctua's Worker, declared in `cloudflare.config.ts`. */
  interface NoctuaWorkerEnv {
    /** Secret. Without it noctua plays its three local tracks. */
    JAMENDO_CLIENT_ID?: string;
    /** Public origin, for canonical links and social cards. */
    NOCTUA_SITE_URL?: string;
  }

  export const env: NoctuaWorkerEnv;
}
