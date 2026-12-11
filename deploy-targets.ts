/** The Workers noctua deploys to, picked by NOCTUA_TARGET in `cloudflare.config.ts`. */
export interface DeployTarget {
  /** Worker name. */
  readonly name: string;
  /** Zone routes on brunodogbase.tech (not custom domains: back out by deleting the route). */
  readonly routes: readonly string[];
  /** Whether search engines may index it, bound as NOCTUA_SEARCH_INDEXING (`on` or `off`). */
  readonly searchIndexing: boolean;
  /** Public origin, bound as NOCTUA_SITE_URL. */
  readonly siteUrl: string;
}

export type DeployTargetName = "staging" | "production";

export const DEPLOY_TARGETS: Readonly<Record<DeployTargetName, DeployTarget>> = {
  production: {
    name: "noctua-prod",
    routes: ["noctua.brunodogbase.tech/*"],
    searchIndexing: true,
    siteUrl: "https://noctua.brunodogbase.tech",
  },
  staging: {
    name: "noctua-staging",
    routes: [],
    searchIndexing: false,
    siteUrl: "https://noctua-staging.dogbasebruno.workers.dev",
  },
};

/** The target named by NOCTUA_TARGET (`staging` by default); throws for an unknown name. */
export function selectDeployTarget(env: Readonly<Record<string, string | undefined>> = process.env): DeployTarget {
  const name = env.NOCTUA_TARGET ?? "staging";
  if (!Object.hasOwn(DEPLOY_TARGETS, name)) {
    throw new Error(`Unknown NOCTUA_TARGET="${name}": expected one of ${Object.keys(DEPLOY_TARGETS).join(", ")}.`);
  }
  return DEPLOY_TARGETS[name as DeployTargetName];
}
