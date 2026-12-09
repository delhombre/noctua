import type { HeardTracks } from "@/domain/listening-history";

const STORAGE_KEY = "noctua:heard";

/** The listener's history, kept in the browser: noctua holds nothing about its listeners on the server. */
export function readHeardTracks(storage: Pick<Storage, "getItem">): HeardTracks {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function writeHeardTracks(storage: Pick<Storage, "setItem">, heard: HeardTracks): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(heard));
  } catch {
    // A full or blocked storage only costs a few repeats.
  }
}
