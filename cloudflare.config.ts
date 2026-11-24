import { bindings, defineConfig, defineWorker, exports, triggers } from "cf/config";

import { selectDeployTarget } from "./worker/deploy-targets.ts";

// NOCTUA_TARGET=staging (default) or production.
const { name, routes, siteUrl, vars } = selectDeployTarget();
const textVars = Object.fromEntries(Object.entries(vars).map(([key, value]) => [key, bindings.text(value)]));

export default defineConfig({
  worker: defineWorker({
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    compatibilityDate: "2026-11-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./worker/index.ts",
    env: {
      ASSETS: bindings.assets(),
      JAMENDO_CLIENT_ID: bindings.secret(),
      LISTENER_STATE: bindings.durableObject({
        exportName: "ListenerStateObject",
        worker: name,
      }),
      NOCTUA_SITE_URL: bindings.text(siteUrl),
      ...textVars,
    },
    exports: {
      ListenerStateObject: exports.durableObject({ storage: "sqlite" }),
    },
    name,
    observability: { enabled: true },
    triggers: routes.map((pattern) => triggers.fetch({ pattern, zone: "brunodogbase.tech" })),
  }),
});
