import { describe, expect, it } from "vitest";
import { chooseTracksToQueue, rememberHeard } from "@/domain/listening-history";
import type { Track } from "@/domain/track";

const track = (id: string): Track => ({ artist: "Artist", id, streamUrl: `https://example.com/${id}.mp3`, title: id });

describe("rememberHeard", () => {
  it("adds a track once, most recent last", () => {
    expect(rememberHeard(["a", "b"], "a")).toEqual(["b", "a"]);
  });

  it("forgets the oldest tracks past its limit", () => {
    const heard = Array.from({ length: 500 }, (_, index) => `t${index}`);

    const next = rememberHeard(heard, "new");

    expect(next).toHaveLength(500);
    expect(next[0]).toBe("t1");
    expect(next.at(-1)).toBe("new");
  });
});

describe("chooseTracksToQueue", () => {
  it("leaves out the tracks already heard", () => {
    expect(chooseTracksToQueue([track("a"), track("b")], ["a"]).map(({ id }) => id)).toEqual(["b"]);
  });

  it("repeats tracks rather than fall silent when everything was heard", () => {
    expect(chooseTracksToQueue([track("a")], ["a"]).map(({ id }) => id)).toEqual(["a"]);
  });
});
