import type { Track } from "@/music/domain/track";

export interface UserTrackQueue {
  dequeue(userId: string, count: number): Promise<Track[]>;
  enqueue(userId: string, tracks: Track[]): Promise<void>;
  getLength(userId: string): Promise<number>;
}
