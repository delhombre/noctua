export type UserTrackHistory = {
  getSeenTrackIds(userId: string): Promise<Set<string>>;
  addSeen(userId: string, trackIds: string[]): Promise<void>;
};
