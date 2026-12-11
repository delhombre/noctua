import { describe, expect, it } from "vitest";
import { renderRobotsText, renderSitemap, renderStructuredData } from "@/application/site-files";

const ORIGIN = "https://noctua.example";

describe("renderRobotsText", () => {
  it("welcomes crawlers on the public site and names its sitemap", () => {
    expect(renderRobotsText({ indexing: true, origin: ORIGIN })).toBe(
      "User-agent: *\nAllow: /\n\nSitemap: https://noctua.example/sitemap.xml\n"
    );
  });

  it("closes any other deployment to every crawler", () => {
    expect(renderRobotsText({ indexing: false, origin: ORIGIN })).toBe("User-agent: *\nDisallow: /\n");
  });
});

describe("renderSitemap", () => {
  it("lists the home page of the origin", () => {
    expect(renderSitemap(ORIGIN)).toContain("<loc>https://noctua.example/</loc>");
  });
});

describe("renderStructuredData", () => {
  it("describes noctua as a free web app at its public address", () => {
    expect(JSON.parse(renderStructuredData({ description: "Calm music.", origin: ORIGIN }))).toMatchObject({
      "@type": "WebApplication",
      description: "Calm music.",
      image: "https://noctua.example/og.png",
      isAccessibleForFree: true,
      name: "Noctua",
      url: "https://noctua.example/",
    });
  });

  it("cannot close its script element early", () => {
    const json = renderStructuredData({ description: "</script><script>", origin: ORIGIN });

    expect(json).not.toContain("<");
    expect(JSON.parse(json).description).toBe("</script><script>");
  });
});
