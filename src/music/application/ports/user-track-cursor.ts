export interface UserTrackCursor {
  nextOffset(userId: string, increment: number): Promise<number>;
  reset(userId: string): Promise<void>;
}
