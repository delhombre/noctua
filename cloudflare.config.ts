import { bindings, defineConfig, defineWorker, triggers } from "cf/config";
import { selectDeployTarget } from "./deploy-targets.ts";

/**
 * One Worker per target, picked by NOCTUA_TARGET when the app is built (`pnpm build:staging` or
 * `pnpm build:production`, then `pnpm deploy`, which ships what the build wrote). The Worker holds no
 * state: its only secret is the Jamendo key, set on the Worker itself and, for `pnpm dev`, in `.dev.vars`.
 */
const { name, routes, siteUrl } = selectDeployTarget();

export default defineConfig({
  worker: defineWorker({
    compatibilityDate: "2026-11-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    env: {
      JAMENDO_CLIENT_ID: bindings.secret(),
      NOCTUA_SITE_URL: bindings.text(siteUrl),
    },
    name,
    observability: { enabled: true },
    triggers: routes.map((pattern) => triggers.fetch({ pattern, zone: "brunodogbase.tech" })),
  }),
});
