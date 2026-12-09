import { motion } from "motion/react";
import Image from "next/image";
import { describeLicense } from "@/music/domain/license";
import type { Track, TrackCredit } from "@/music/domain/track";
import { getPlaybackStatusLabel, type PlaybackStatus } from "@/music/ui/playback-status";

export function TrackInfoPanel({
  isBuffering,
  isRecycled,
  playbackStatus,
  track,
  upcomingTracks,
}: {
  isBuffering: boolean;
  isRecycled: boolean;
  playbackStatus: PlaybackStatus;
  track: Track;
  upcomingTracks: Track[];
}) {
  return (
    <div className="absolute top-4 left-1/2 z-10 flex w-[min(92vw,360px)] -translate-x-1/2 flex-col items-stretch gap-3 text-content-emphasis sm:top-8 sm:right-8 sm:left-auto sm:w-auto sm:translate-x-0 sm:items-end">
      <NowPlayingCard isBuffering={isBuffering} isRecycled={isRecycled} playbackStatus={playbackStatus} track={track} />
      {upcomingTracks.length > 0 ? <UpcomingTracksList tracks={upcomingTracks} /> : null}
    </div>
  );
}

function NowPlayingCard({
  isBuffering,
  isRecycled,
  playbackStatus,
  track,
}: {
  isBuffering: boolean;
  isRecycled: boolean;
  playbackStatus: PlaybackStatus;
  track: Track;
}) {
  return (
    <div className="flex w-full items-center gap-3 rounded-2xl border border-white/5 bg-bg-subtle/70 p-3 backdrop-blur sm:w-auto">
      {track.imageUrl ? (
        <Image
          alt={track.title}
          className="size-12 rounded-xl object-cover"
          height={48}
          src={track.imageUrl}
          width={48}
        />
      ) : (
        <div className="flex size-12 items-center justify-center rounded-xl bg-bg-default/30 text-content-muted text-xs">
          NOCTUA
        </div>
      )}
      <div className="noctua-text-contrast flex flex-col text-left sm:text-right">
        <div className="flex items-center gap-2 text-content-muted text-xs uppercase tracking-wider sm:justify-end">
          <span>{isBuffering ? "Buffering" : getPlaybackStatusLabel(playbackStatus)}</span>
          {isRecycled ? (
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-2xs text-content-muted/70">
              Mix expanded
            </span>
          ) : null}
        </div>
        <span className="font-medium text-sm">{track.title}</span>
        <span className="text-content-muted text-xs">{track.artist}</span>
        {track.credit ? <TrackCreditLine credit={track.credit} /> : null}
      </div>
    </div>
  );
}

const creditLinkClass =
  "underline decoration-white/20 underline-offset-2 transition-colors hover:text-content-emphasis hover:decoration-white/60";

/** The licence and the Jamendo page of the track: Creative Commons BY asks every player to credit the work. */
function TrackCreditLine({ credit }: { credit: TrackCredit }) {
  // An unnamed licence still gets a link: attribution asks for the licence to be indicated.
  const licenseName = credit.licenseUrl ? (describeLicense(credit.licenseUrl) ?? "Licence") : undefined;

  if (!(credit.licenseUrl || credit.trackUrl)) {
    return null;
  }

  return (
    <span className="mt-0.5 flex items-center gap-1.5 text-2xs text-content-muted/70 sm:justify-end">
      {credit.licenseUrl ? (
        <a className={creditLinkClass} href={credit.licenseUrl} rel="noopener noreferrer" target="_blank">
          {licenseName}
        </a>
      ) : null}
      {credit.licenseUrl && credit.trackUrl ? <span aria-hidden="true">·</span> : null}
      {credit.trackUrl ? (
        <a className={creditLinkClass} href={credit.trackUrl} rel="noopener noreferrer" target="_blank">
          Jamendo
        </a>
      ) : null}
    </span>
  );
}

function UpcomingTracksList({ tracks }: { tracks: Track[] }) {
  return (
    <div className="flex max-w-full gap-2 overflow-x-auto pr-1 pb-1 text-left sm:flex-col sm:overflow-visible sm:pr-0 sm:pb-0 sm:text-right">
      {tracks.map((track) => (
        <UpcomingTrackCard key={track.id} track={track} />
      ))}
    </div>
  );
}

function UpcomingTrackCard({ track }: { track: Track }) {
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="flex min-w-40 items-center justify-between gap-2 rounded-xl border border-white/5 bg-bg-default/20 px-3 py-2 text-content-muted sm:min-w-0"
      initial={{ opacity: 0, y: 8 }}
      layout
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {track.imageUrl ? (
        <Image
          alt={track.title}
          className="size-7 rounded-lg object-cover"
          height={28}
          src={track.imageUrl}
          width={28}
        />
      ) : (
        <div className="flex size-7 items-center justify-center rounded-lg bg-bg-default/40 text-[9px] text-content-muted">
          NOCTUA
        </div>
      )}
      <div className="noctua-text-contrast flex flex-col text-left sm:text-right">
        <span className="wrap-break-word max-w-36 text-2xs text-content-muted/80 uppercase tracking-wider sm:max-w-28">
          {track.title}
        </span>
        <span className="wrap-break-word max-w-36 text-2xs text-content-muted/60 uppercase tracking-wider sm:max-w-28">
          {track.artist}
        </span>
      </div>
    </motion.div>
  );
}
