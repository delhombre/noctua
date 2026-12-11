/** `robots.txt`: the public site welcomes crawlers and names its sitemap; any other deployment closes itself. */
export function renderRobotsText({ indexing, origin }: { indexing: boolean; origin: string }): string {
  if (!indexing) {
    return "User-agent: *\nDisallow: /\n";
  }
  return `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
}

/** The sitemap of a one-page app: its home. */
export function renderSitemap(origin: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>\n`;
}

/**
 * The app for search engines, as JSON-LD. `<` is escaped so the text can sit in a `<script>`
 * without closing it; the result parses back to the same value.
 */
export function renderStructuredData({ description, origin }: { description: string; origin: string }): string {
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    applicationCategory: "MultimediaApplication",
    description,
    image: `${origin}/og.png`,
    inLanguage: "en",
    isAccessibleForFree: true,
    name: "Noctua",
    operatingSystem: "Any",
    url: `${origin}/`,
  };
  return JSON.stringify(app).replaceAll("<", "\\u003c");
}
