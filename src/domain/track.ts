export type TrackId = string;

/** Where a listener can find the track and under which licence it is shared. */
export interface TrackCredit {
  readonly licenseUrl?: string;
  readonly trackUrl?: string;
}

export interface Track {
  readonly artist: string;
  readonly credit?: TrackCredit;
  readonly id: TrackId;
  readonly imageUrl?: string;
  readonly streamUrl: string;
  readonly title: string;
}
