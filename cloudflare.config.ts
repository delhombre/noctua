import { bindings, defineConfig, defineWorker, exports } from "cf/config";

const name = "noctua-staging";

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
      NOCTUA_SITE_URL: bindings.text("https://noctua-staging.dogbasebruno.workers.dev"),
    },
    exports: {
      ListenerStateObject: exports.durableObject({ storage: "sqlite" }),
    },
    name,
    observability: { enabled: true },
  }),
});
