import { describe, expect, it } from "vitest";
import { createJamendoCatalog } from "@/infrastructure/catalogs/jamendo-catalog.adapter";

const answer = (body: unknown, status = 200): typeof fetch => {
  const requests: string[] = [];
  const fetcher = ((input: RequestInfo | URL) => {
    requests.push(input.toString());
    return Promise.resolve(new Response(JSON.stringify(body), { status }));
  }) as typeof fetch & { requests: string[] };
  fetcher.requests = requests;
  return fetcher;
};

const jamendoTrack = {
  artist_name: "Fankel",
  audio: "https://prod-1.storage.jamendo.com/?trackid=1848357&format=mp32",
  id: "1848357",
  image: "https://usercontent.jamendo.com?type=album&id=368084&width=300",
  license_ccurl: "http://creativecommons.org/licenses/by-nc-nd/3.0/",
  name: "mañana será tarde",
  shareurl: "https://www.jamendo.com/track/1848357",
};

describe("createJamendoCatalog", () => {
  it("asks for any of the tags, the good-quality stream and a sharp cover", async () => {
    const fetcher = answer({ results: [] }) as typeof fetch & { requests: string[] };

    await createJamendoCatalog({ clientId: "client-123", fetcher }).listTracks({
      limit: 10,
      offset: 40,
      tags: ["relaxation", "ambient"],
    });

    const url = new URL(fetcher.requests[0] ?? "");
    expect(url.origin + url.pathname).toBe("https://api.jamendo.com/v3.0/tracks/");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      audioformat: "mp32",
      client_id: "client-123",
      format: "json",
      fuzzytags: "relaxation+ambient",
      imagesize: "300",
      limit: "10",
      offset: "40",
    });
  });

  it("maps a Jamendo track, with its page and licence", async () => {
    const catalog = createJamendoCatalog({ clientId: "id", fetcher: answer({ results: [jamendoTrack] }) });

    expect(await catalog.listTracks({ limit: 1, offset: 0, tags: ["ambient"] })).toEqual([
      {
        artist: "Fankel",
        credit: {
          licenseUrl: "http://creativecommons.org/licenses/by-nc-nd/3.0/",
          trackUrl: "https://www.jamendo.com/track/1848357",
        },
        id: "1848357",
        imageUrl: "https://usercontent.jamendo.com?type=album&id=368084&width=300",
        streamUrl: "https://prod-1.storage.jamendo.com/?trackid=1848357&format=mp32",
        title: "mañana será tarde",
      },
    ]);
  });

  it("leaves out the fields Jamendo sends empty", async () => {
    const bare = { ...jamendoTrack, image: "", license_ccurl: "", shareurl: "" };
    const catalog = createJamendoCatalog({ clientId: "id", fetcher: answer({ results: [bare] }) });

    const [track] = await catalog.listTracks({ limit: 1, offset: 0, tags: ["ambient"] });

    expect(track).not.toHaveProperty("imageUrl");
    expect(track).not.toHaveProperty("credit");
  });

  it("returns nothing when Jamendo fails or answers something unexpected", async () => {
    const query = { limit: 1, offset: 0, tags: ["ambient"] };

    expect(await createJamendoCatalog({ clientId: "id", fetcher: answer({}, 500) }).listTracks(query)).toEqual([]);
    expect(await createJamendoCatalog({ clientId: "id", fetcher: answer({ oops: true }) }).listTracks(query)).toEqual(
      []
    );
    const offline: typeof fetch = () => Promise.reject(new Error("offline"));
    expect(await createJamendoCatalog({ clientId: "id", fetcher: offline }).listTracks(query)).toEqual([]);
  });
});
