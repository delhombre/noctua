import { createFileRoute } from "@tanstack/react-router";
import { renderRobotsText } from "@/application/site-files";
import { searchIndexing, siteUrl } from "@/infrastructure/composition.server";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(renderRobotsText({ indexing: searchIndexing(), origin: siteUrl() }), {
          headers: { "content-type": "text/plain; charset=utf-8" },
        }),
    },
  },
});
