import { describe, expect, it } from "vitest";
import {
  appendTracks,
  createPlaylist,
  currentTrack,
  needsMoreTracks,
  skipBack,
  skipForward,
  upcomingTracks,
} from "@/domain/playlist";
import type { Track } from "@/domain/track";

const track = (id: string): Track => ({ artist: "Artist", id, streamUrl: `https://example.com/${id}.mp3`, title: id });

describe("playlist", () => {
  it("starts on the first track", () => {
    expect(currentTrack(createPlaylist([track("a"), track("b")]))?.id).toBe("a");
    expect(currentTrack(createPlaylist([]))).toBeUndefined();
  });

  it("moves forward, then starts the queue over rather than going silent", () => {
    const playlist = createPlaylist([track("a"), track("b")]);

    expect(currentTrack(skipForward(playlist))?.id).toBe("b");
    expect(currentTrack(skipForward(skipForward(playlist)))?.id).toBe("a");
  });

  it("starts over from the oldest track it still holds", () => {
    const atEnd = skipForward(
      skipForward(skipForward(createPlaylist([track("a"), track("b"), track("c"), track("d")])))
    );

    expect(atEnd.tracks.map(({ id }) => id)).toEqual(["b", "c", "d"]);
    expect(currentTrack(skipForward(atEnd))?.id).toBe("b");
  });

  it("moves back and stays on the first track", () => {
    const playlist = skipForward(createPlaylist([track("a"), track("b")]));

    expect(currentTrack(skipBack(playlist))?.id).toBe("a");
    expect(currentTrack(skipBack(skipBack(playlist)))?.id).toBe("a");
  });

  it("appends only tracks it does not hold yet", () => {
    const playlist = appendTracks(createPlaylist([track("a")]), [track("a"), track("b")]);

    expect(playlist.tracks.map(({ id }) => id)).toEqual(["a", "b"]);
  });

  it("keeps two tracks behind the current one and drops older ones", () => {
    let playlist = createPlaylist(["a", "b", "c", "d", "e"].map(track));
    playlist = skipForward(skipForward(skipForward(skipForward(playlist))));

    expect(playlist.tracks.map(({ id }) => id)).toEqual(["c", "d", "e"]);
    expect(currentTrack(playlist)?.id).toBe("e");
  });

  it("lists the next tracks", () => {
    const playlist = createPlaylist(["a", "b", "c"].map(track));

    expect(upcomingTracks(playlist, 5).map(({ id }) => id)).toEqual(["b", "c"]);
  });

  it("asks for more tracks when three or fewer are left ahead", () => {
    expect(needsMoreTracks(createPlaylist(["a", "b", "c", "d", "e"].map(track)))).toBe(false);
    expect(needsMoreTracks(createPlaylist(["a", "b", "c", "d"].map(track)))).toBe(true);
  });
});
