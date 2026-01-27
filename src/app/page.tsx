import { NoctuaPlayer } from "@/components/noctua-player";
import { env } from "@/env";
import { loadFeaturedTracks } from "@/music/application/use-cases/load-featured-tracks";
import { resolveCatalogKind } from "@/music/infra/catalogs/catalog-factory";
import { createJamendoCatalog } from "@/music/infra/catalogs/jamendo-catalog";
import { createLocalCatalog, localTracks } from "@/music/infra/catalogs/local-catalog";

export const dynamic = "force-dynamic";

const parseTags = (value: string) =>
  value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

export default async function HomePage() {
  const tags = parseTags(env.NOCTUA_TAGS);
  const limit = env.NOCTUA_LIMIT;
  const shuffle = env.NOCTUA_SHUFFLE;

  const fallbackCatalog = createLocalCatalog();
  const primaryCatalog =
    resolveCatalogKind(env.JAMENDO_CLIENT_ID) === "jamendo"
      ? createJamendoCatalog({ clientId: env.JAMENDO_CLIENT_ID })
      : fallbackCatalog;

  const tracks = await loadFeaturedTracks(primaryCatalog, fallbackCatalog, {
    tags,
    limit,
    shuffle,
  });

  const fallbackTracks = tracks.length > 0 ? tracks : localTracks;

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 sm:px-6">
      <NoctuaPlayer tracks={fallbackTracks} />
    </main>
  );
}
