export type TrackId = string;

/** Where a listener can find the track and under which licence it is shared. */
export interface TrackCredit {
  licenseUrl?: string;
  trackUrl?: string;
}

export interface Track {
  artist: string;
  credit?: TrackCredit;
  durationSeconds?: number;
  id: TrackId;
  imageUrl?: string;
  streamUrl: string;
  title: string;
}
