import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { findTracks } from "@/application/find-tracks";
import { trackPageRequestSchema } from "@/application/track-page-request";
import { pickStartOffset } from "@/domain/catalog-position";
import { siteUrl, trackSources } from "@/infrastructure/composition.server";
import { Player } from "@/presentation/components/player";

const PAGE_SIZE = 10;

/** A page of tracks, read on the server so the Jamendo key never reaches the browser. */
const fetchTracks = createServerFn({ method: "GET" })
  .validator(trackPageRequestSchema)
  .handler(({ data }) => findTracks(trackSources(), data));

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
          { content: `${loaderData.siteUrl}/`, property: "og:url" },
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
      <Player initialTracks={initialTracks} loadTracks={(page) => fetchTracks({ data: page })} />
    </main>
  );
}
