import { createFileRoute } from "@tanstack/react-router";
import { renderSitemap } from "@/application/site-files";
import { siteUrl } from "@/infrastructure/composition.server";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(renderSitemap(siteUrl()), { headers: { "content-type": "application/xml; charset=utf-8" } }),
    },
  },
});
