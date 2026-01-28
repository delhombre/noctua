export type UserTrackCursor = {
  nextOffset(userId: string, increment: number): Promise<number>;
  reset(userId: string): Promise<void>;
};
