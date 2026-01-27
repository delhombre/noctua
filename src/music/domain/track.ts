export type TrackId = string;

export type Track = {
  id: TrackId;
  title: string;
  artist: string;
  streamUrl: string;
  imageUrl?: string;
  durationSeconds?: number;
};
