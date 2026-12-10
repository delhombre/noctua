import { describe, expect, it } from "vitest";
import { recordRefill, startRefillSchedule, waitBeforeRefill } from "@/presentation/refill-schedule";

const NOW = 1_000_000;

describe("refill schedule", () => {
  it("may ask at once, from the offset the page was rendered with", () => {
    const schedule = startRefillSchedule(40);

    expect(schedule.offset).toBe(40);
    expect(waitBeforeRefill(schedule, NOW)).toBe(0);
  });

  it("moves on and may ask again at once after a page that added tracks", () => {
    const backedOff = recordRefill(startRefillSchedule(0), { kind: "failed" }, NOW);

    const schedule = recordRefill(backedOff, { kind: "added", nextOffset: 10 }, NOW);

    expect(schedule.offset).toBe(10);
    expect(waitBeforeRefill(schedule, NOW)).toBe(0);
  });

  it("moves on but waits four seconds after a page with nothing new", () => {
    const schedule = recordRefill(startRefillSchedule(0), { kind: "nothing-new", nextOffset: 10 }, NOW);

    expect(schedule.offset).toBe(10);
    expect(waitBeforeRefill(schedule, NOW)).toBe(4000);
    expect(waitBeforeRefill(schedule, NOW + 5000)).toBe(0);
  });

  it("keeps its place after a failure and waits half as long again each time, up to thirty seconds", () => {
    const fail = (schedule: ReturnType<typeof startRefillSchedule>) => recordRefill(schedule, { kind: "failed" }, NOW);

    const once = fail(startRefillSchedule(20));
    const twice = fail(once);
    const many = [1, 2, 3, 4, 5, 6].reduce(fail, twice);

    expect(once.offset).toBe(20);
    expect(waitBeforeRefill(once, NOW)).toBe(4000);
    expect(waitBeforeRefill(twice, NOW)).toBe(6000);
    expect(waitBeforeRefill(many, NOW)).toBe(30_000);
  });
});
