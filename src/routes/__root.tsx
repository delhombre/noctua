import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import appCss from "@/presentation/styles/app.css?url";

const DESCRIPTION = "A minimal listening space for calm focus and slow rhythms.";

export const Route = createRootRoute({
  component: Root,
  head: () => ({
    links: [
      { href: appCss, rel: "stylesheet" },
      { href: "/favicon.svg", rel: "icon", type: "image/svg+xml" },
      { href: "/favicon.ico", rel: "icon", sizes: "any" },
      { href: "/apple-touch-icon.png", rel: "apple-touch-icon", sizes: "180x180" },
      { href: "/manifest.webmanifest", rel: "manifest" },
    ],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1, viewport-fit=cover", name: "viewport" },
      { title: "Noctua: Focus Room" },
      { content: DESCRIPTION, name: "description" },
      { content: "#0b0c10", name: "theme-color" },
      { content: "Noctua", property: "og:site_name" },
      { content: "Noctua: Focus Room", property: "og:title" },
      { content: DESCRIPTION, property: "og:description" },
      { content: "website", property: "og:type" },
      { content: "summary_large_image", name: "twitter:card" },
    ],
  }),
});

function Root() {
  return (
    <html className="dark" lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
