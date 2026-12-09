import { describe, expect, it } from "vitest";
import { readHeardTracks, writeHeardTracks } from "@/presentation/heard-tracks-storage";

const memoryStorage = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
};

describe("heard tracks storage", () => {
  it("reads back what it wrote", () => {
    const storage = memoryStorage();

    writeHeardTracks(storage, ["a", "b"]);

    expect(readHeardTracks(storage)).toEqual(["a", "b"]);
  });

  it("reads an empty history from nothing, or from something that is not a list of ids", () => {
    expect(readHeardTracks(memoryStorage())).toEqual([]);

    const storage = memoryStorage();
    storage.setItem("noctua:heard", "{not json");
    expect(readHeardTracks(storage)).toEqual([]);

    storage.setItem("noctua:heard", JSON.stringify(["a", 3, null]));
    expect(readHeardTracks(storage)).toEqual(["a"]);
  });
});
