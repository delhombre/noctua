/**
 * The Workers environments noctua deploys to, picked by NOCTUA_TARGET in
 * cloudflare.config.ts. The Durable Object binding points at the target's own
 * Worker name, so each target keeps its own listener state.
 */
export interface DeployTarget {
  /** Worker name. */
  readonly name: string;
  /** Zone routes on brunodogbase.tech (not custom domains: back out by deleting the route). */
  readonly routes: readonly string[];
  /** Public origin, bound as NOCTUA_SITE_URL (metadata, sitemap, robots). */
  readonly siteUrl: string;
  /** Plain text settings bound on the Worker (src/env.ts reads them). */
  readonly vars: Readonly<Record<string, string>>;
}

export type DeployTargetName = "staging" | "production";

export const DEPLOY_TARGETS: Readonly<Record<DeployTargetName, DeployTarget>> = {
  // Dark until cutover: no route, no custom domain.
  production: {
    name: "noctua-prod",
    routes: ["noctua.brunodogbase.tech/*"],
    siteUrl: "https://noctua.brunodogbase.tech",
    // Same values as the k8s deployment (noctua-secrets), bound explicitly so
    // a change to the src/env.ts defaults cannot silently change production.
    vars: { NOCTUA_LIMIT: "10", NOCTUA_SHUFFLE: "true", NOCTUA_TAGS: "relaxation,ambient,lofi" },
  },
  staging: { name: "noctua-staging", routes: [], siteUrl: "https://noctua-staging.dogbasebruno.workers.dev", vars: {} },
};

/** The target named by NOCTUA_TARGET (`staging` by default); throws for an unknown name. */
export function selectDeployTarget(env: Readonly<Record<string, string | undefined>> = process.env): DeployTarget {
  const name = env.NOCTUA_TARGET ?? "staging";
  if (!Object.hasOwn(DEPLOY_TARGETS, name)) {
    throw new Error(`Unknown NOCTUA_TARGET="${name}": expected one of ${Object.keys(DEPLOY_TARGETS).join(", ")}.`);
  }
  return DEPLOY_TARGETS[name as DeployTargetName];
}
