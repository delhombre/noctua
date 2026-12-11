import { bindings, defineConfig, defineWorker, exports, triggers } from "cf/config";
import { selectDeployTarget } from "./deploy-targets.ts";

/**
 * One Worker per target, picked by NOCTUA_TARGET when the app is built (`pnpm build:staging` or
 * `pnpm build:production`, then `pnpm run deploy`, which ships what the build wrote). The Worker holds no
 * state: its only secret is the Jamendo key, set on the Worker itself and, for `pnpm dev`, in `.dev.vars`.
 */
const { name, routes, searchIndexing, siteUrl } = selectDeployTarget();

export default defineConfig({
  worker: defineWorker({
    compatibilityDate: "2026-11-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    env: {
      JAMENDO_CLIENT_ID: bindings.secret(),
      NOCTUA_SEARCH_INDEXING: bindings.text(searchIndexing ? "on" : "off"),
      NOCTUA_SITE_URL: bindings.text(siteUrl),
    },
    exports: {
      // The listener state of the Next.js version: deleting the namespace lets a Worker that ran it
      // take the stateless build. Remove this line once staging and production have both shipped it.
      ListenerStateObject: exports.durableObject({ state: "deleted" }),
    },
    name,
    observability: { enabled: true },
    triggers: routes.map((pattern) => triggers.fetch({ pattern, zone: "brunodogbase.tech" })),
  }),
});
