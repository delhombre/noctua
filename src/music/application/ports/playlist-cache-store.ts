export interface PlaylistCacheStore {
  get(userId: string, key: string): Promise<string | null>;
  set(userId: string, key: string, value: string, ttlSeconds: number): Promise<void>;
}
