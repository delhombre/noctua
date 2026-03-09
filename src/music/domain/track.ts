export type TrackId = string;

export interface Track {
  artist: string;
  durationSeconds?: number;
  id: TrackId;
  imageUrl?: string;
  streamUrl: string;
  title: string;
}
