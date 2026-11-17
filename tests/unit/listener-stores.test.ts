import { afterEach, describe, expect, it, vi } from "vitest";
import type { ListenerStateNamespace, ListenerStateStub } from "@/music/infra/listener-state/durable-listener-stores";
import {
  createListenerStores,
  declareWorkersRuntime,
  provideListenerState,
} from "@/music/infra/listener-state/listener-stores";

vi.mock("@/music/infra/redis/redis-client", () => ({
  getRedisClient: () => {
    throw new Error("redis must not be reached when a Durable Object namespace is provided");
  },
}));

const missingBinding = /LISTENER_STATE/;
const redisUnreachable = /redis must not be reached/;

describe("createListenerStores", () => {
  afterEach(() => {
    provideListenerState(undefined);
    declareWorkersRuntime(false);
  });

  it("serves from the provided Durable Object namespace", async () => {
    const asked: string[] = [];
    const stub = { nextOffset: async () => 7 } as unknown as ListenerStateStub;
    const namespace: ListenerStateNamespace = {
      get: (listenerId) => {
        asked.push(listenerId);
        return stub;
      },
    };

    provideListenerState(namespace);

    expect(await createListenerStores().cursor.nextOffset("listener-1", 12)).toBe(7);
    expect(asked).toEqual(["listener-1"]);
  });

  it("falls back to Redis when nothing is provided", async () => {
    await expect(createListenerStores().cursor.nextOffset("listener-1", 12)).rejects.toThrow(redisUnreachable);
  });

  it("fails loudly on Workers when the Durable Object namespace was never provided", () => {
    declareWorkersRuntime(true);

    expect(() => createListenerStores()).toThrow(missingBinding);
  });
});
