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
      tags: ["relaxation", "ambient"],
      limit: 2,
    });

    const url = new URL(requestedUrl);

    expect(url.origin + url.pathname).toBe("https://api.jamendo.com/v3.0/tracks/");
    expect(url.searchParams.get("client_id")).toBe("client-123");
    expect(url.searchParams.get("format")).toBe("json");
    expect(url.searchParams.get("tags")).toBe("relaxation+ambient");
    expect(url.searchParams.get("limit")).toBe("2");
  });

  it("maps Jamendo results to tracks", async () => {
    const fetcher: typeof fetch = () =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            results: [
              {
                id: "88",
                name: "Slow Tide",
                artist_name: "Noctua",
                audio: "https://example.com/slow-tide.mp3",
                image: "https://example.com/slow-tide.jpg",
                duration: "201",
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
      tags: ["relaxation"],
      limit: 1,
    });

    expect(tracks).toEqual([
      {
        id: "88",
        title: "Slow Tide",
        artist: "Noctua",
        streamUrl: "https://example.com/slow-tide.mp3",
        imageUrl: "https://example.com/slow-tide.jpg",
        durationSeconds: 201,
      },
    ]);
  });
});
