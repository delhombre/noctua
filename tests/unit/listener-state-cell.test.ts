import { describe, expect, it } from "vitest";
import {
  createListenerStateCell,
  type ListenerStateStorage,
  type StoredEntry,
} from "@/music/infra/listener-state/listener-state-cell";

const createStorage = () => {
  const entries = new Map<string, StoredEntry<unknown>>();
  const alarms: number[] = [];
  const storage: ListenerStateStorage = {
    keys: () => [...entries.keys()],
    read: <T>(key: string) => entries.get(key) as StoredEntry<T> | undefined,
    remove: (key) => {
      entries.delete(key);
    },
    scheduleAlarm: (at) => {
      alarms.push(at);
    },
    write: (key, entry) => {
      entries.set(key, entry);
    },
  };
  return { alarms, entries, storage };
};

const setup = () => {
  let now = 1_000_000;
  const memory = createStorage();
  const cell = createListenerStateCell({ now: () => now, storage: memory.storage });
  return {
    advance: (ms: number) => {
      now += ms;
    },
    cell,
    memory,
    now: () => now,
  };
};

describe("listener state cell", () => {
  it("arms an alarm at the earliest expiry after a write", () => {
    const { cell, memory, now } = setup();

    cell.nextOffset(10, 60_000);
    cell.cacheSet("k", "v", 5000);

    expect(memory.alarms.at(-1)).toBe(now() + 5000);
  });

  it("purges expired entries when the alarm fires and re-arms for the rest", () => {
    const { advance, cell, memory, now } = setup();
    const start = now();

    cell.nextOffset(10, 60_000);
    cell.cacheSet("k", "v", 5000);
    advance(6000);
    cell.expire();

    expect(memory.entries.has("cache:k")).toBe(false);
    expect(memory.entries.has("cursor")).toBe(true);
    expect(memory.alarms.at(-1)).toBe(start + 60_000);
  });

  it("does not arm an alarm once nothing is left", () => {
    const { advance, cell, memory } = setup();

    cell.cacheSet("k", "v", 5000);
    advance(6000);
    const armedBefore = memory.alarms.length;
    cell.expire();

    expect(memory.entries.size).toBe(0);
    expect(memory.alarms.length).toBe(armedBefore);
  });

  it("treats an entry as gone from its expiry instant, before any alarm ran", () => {
    const { advance, cell } = setup();

    cell.cacheSet("k", "v", 5000);
    advance(5000);

    expect(cell.cacheGet("k")).toBeNull();
  });
});
