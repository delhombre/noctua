export interface UserTrackHistory {
  addSeen(userId: string, trackIds: string[]): Promise<void>;
  getSeenTrackIds(userId: string): Promise<Set<string>>;
}
