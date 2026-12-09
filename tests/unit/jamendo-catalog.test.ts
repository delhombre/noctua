import { describe, expect, it } from "vitest";
import { createJamendoCatalog, type JamendoCatalogOptions } from "@/music/infra/catalogs/jamendo-catalog";

describe("createJamendoCatalog", () => {
  it("builds a Jamendo tracks request with tags and limit", async () => {
    let requestedUrl = "";

    const fetcher: typeof fetch = (input) => {
      requestedUrl = input.toString();
      return Promise.resolve(
        new Response(
          JSON.stringify({
            results: [],
          }),
          { status: 200 }
        )
      );
    };

    const options: JamendoCatalogOptions = {
      clientId: "client-123",
      fetcher,
    };

    const catalog = createJamendoCatalog(options);

    await catalog.listTracks({
      limit: 2,
      tags: ["relaxation", "ambient"],
    });

    const url = new URL(requestedUrl);

    expect(url.origin + url.pathname).toBe("https://api.jamendo.com/v3.0/tracks/");
    expect(url.searchParams.get("client_id")).toBe("client-123");
    expect(url.searchParams.get("format")).toBe("json");
    expect(url.searchParams.get("tags")).toBe("relaxation+ambient");
    expect(url.searchParams.get("limit")).toBe("2");
  });

  it("asks for the good-quality stream and a sharp cover", async () => {
    let requestedUrl = "";
    const fetcher: typeof fetch = (input) => {
      requestedUrl = input.toString();
      return Promise.resolve(new Response(JSON.stringify({ results: [] }), { status: 200 }));
    };

    await createJamendoCatalog({ clientId: "client-123", fetcher }).listTracks({ limit: 1, tags: ["ambient"] });

    const url = new URL(requestedUrl);
    expect(url.searchParams.get("audioformat")).toBe("mp32");
    expect(url.searchParams.get("imagesize")).toBe("300");
  });

  it("maps Jamendo results to tracks", async () => {
    const fetcher: typeof fetch = () =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            results: [
              {
                artist_name: "Noctua",
                audio: "https://example.com/slow-tide.mp3",
                duration: "201",
                id: "88",
                image: "https://example.com/slow-tide.jpg",
                license_ccurl: "http://creativecommons.org/licenses/by-sa/3.0/",
                name: "Slow Tide",
                shareurl: "https://www.jamendo.com/track/88",
              },
            ],
          }),
          { status: 200 }
        )
      );

    const catalog = createJamendoCatalog({
      clientId: "client-123",
      fetcher,
    });

    const tracks = await catalog.listTracks({
      limit: 1,
      tags: ["relaxation"],
    });

    expect(tracks).toEqual([
      {
        artist: "Noctua",
        credit: {
          licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/",
          trackUrl: "https://www.jamendo.com/track/88",
        },
        durationSeconds: 201,
        id: "88",
        imageUrl: "https://example.com/slow-tide.jpg",
        streamUrl: "https://example.com/slow-tide.mp3",
        title: "Slow Tide",
      },
    ]);
  });
});
