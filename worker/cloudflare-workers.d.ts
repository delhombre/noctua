// The slice of `cloudflare:workers` this app touches. The full generated types
// (`.cloudflare/types`) pull the workerd globals in and clash with the DOM ones.
declare module "cloudflare:workers" {
  export interface DurableObjectStorage {
    deleteAll(): Promise<void>;
    kv: {
      delete(key: string): boolean;
      get<T>(key: string): T | undefined;
      list<T>(options?: { prefix?: string }): Iterable<[string, T]>;
      put(key: string, value: unknown): void;
    };
    setAlarm(scheduledTime: number): Promise<void>;
  }

  export interface DurableObjectState {
    storage: DurableObjectStorage;
  }

  export abstract class DurableObject<Env = unknown> {
    protected ctx: DurableObjectState;
    protected env: Env;
    constructor(ctx: DurableObjectState, env: Env);
  }
}
