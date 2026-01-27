import type { Track } from "@/music/domain/track";

export type UserTrackQueue = {
  getLength(userId: string): Promise<number>;
  enqueue(userId: string, tracks: Track[]): Promise<void>;
  dequeue(userId: string, count: number): Promise<Track[]>;
};
