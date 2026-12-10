import { env } from "cloudflare:workers";
import type { FindTracksDeps } from "@/application/find-tracks";
import { createJamendoCatalog } from "@/infrastructure/catalogs/jamendo-catalog.adapter";
import { localCatalog } from "@/infrastructure/catalogs/local-catalog.adapter";

/** The only place that reads the Worker's variables: it wires the catalogues to the use case. */
export function trackSources(): FindTracksDeps {
  const clientId = env.JAMENDO_CLIENT_ID?.trim();

  return {
    catalog: clientId ? createJamendoCatalog({ clientId }) : localCatalog,
    fallback: localCatalog,
  };
}

export const siteUrl = (): string => env.NOCTUA_SITE_URL ?? "http://localhost:3004";
