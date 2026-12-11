import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { findTracks } from "@/application/find-tracks";
import { renderStructuredData } from "@/application/site-files";
import { trackPageRequestSchema } from "@/application/track-page-request";
import { pickStartOffset } from "@/domain/catalog-position";
import { siteUrl, trackSources } from "@/infrastructure/composition.server";
import { APP_DESCRIPTION } from "@/presentation/app-description";
import { Player } from "@/presentation/components/player";
import type { LoadTracks } from "@/presentation/hooks/use-playlist";

const PAGE_SIZE = 10;

/** A page of tracks, read on the server: the browser never calls Jamendo's API itself. */
const fetchTracks = createServerFn({ method: "GET" })
  .validator(trackPageRequestSchema)
  .handler(({ data }) => findTracks(trackSources(), data));

const loadTracks: LoadTracks = (page) => fetchTracks({ data: page });

const loadHome = createServerFn({ method: "GET" }).handler(async () => ({
  initialTracks: await findTracks(trackSources(), { limit: PAGE_SIZE, offset: pickStartOffset(Math.random) }),
  siteUrl: siteUrl(),
}));

export const Route = createFileRoute("/")({
  component: Home,
  head: ({ loaderData }) => ({
    links: loaderData ? [{ href: `${loaderData.siteUrl}/`, rel: "canonical" }] : [],
    meta: loaderData
      ? [
          { content: `${loaderData.siteUrl}/og.png`, property: "og:image" },
          { content: `${loaderData.siteUrl}/og.png`, name: "twitter:image" },
          { content: `${loaderData.siteUrl}/`, property: "og:url" },
        ]
      : [],
    scripts: loaderData
      ? [
          {
            children: renderStructuredData({ description: APP_DESCRIPTION, origin: loaderData.siteUrl }),
            type: "application/ld+json",
          },
        ]
      : [],
  }),
  loader: () => loadHome(),
  // Each visit starts somewhere else in the catalogue: never serve a cached page.
  staleTime: 0,
});

function Home() {
  const { initialTracks } = Route.useLoaderData();

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 sm:px-6">
      <Player initialTracks={initialTracks} loadTracks={loadTracks} />
    </main>
  );
}
