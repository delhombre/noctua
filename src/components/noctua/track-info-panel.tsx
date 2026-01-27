import { motion } from "motion/react";
import Image from "next/image";
import type { Track } from "@/music/domain/track";
import { getPlaybackStatusLabel, type PlaybackStatus } from "@/music/ui/playback-status";

export function TrackInfoPanel({
  isBuffering,
  lastPlayedTrack,
  playbackStatus,
  track,
  upcomingTracks,
}: {
  isBuffering: boolean;
  lastPlayedTrack?: Track;
  playbackStatus: PlaybackStatus;
  track: Track;
  upcomingTracks: Track[];
}) {
  return (
    <div className="-translate-x-1/2 absolute top-4 left-1/2 z-10 flex w-[min(92vw,360px)] flex-col items-stretch gap-3 text-content-emphasis sm:top-8 sm:right-8 sm:left-auto sm:w-auto sm:translate-x-0 sm:items-end">
      <NowPlayingCard isBuffering={isBuffering} playbackStatus={playbackStatus} track={track} />
      {lastPlayedTrack ? <LastPlayedCard track={lastPlayedTrack} /> : null}
      {upcomingTracks.length > 0 ? <UpcomingTracksList tracks={upcomingTracks} /> : null}
    </div>
  );
}

function NowPlayingCard({
  isBuffering,
  playbackStatus,
  track,
}: {
  isBuffering: boolean;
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
        <span className="text-content-muted text-xs uppercase tracking-[0.05em]">
          {isBuffering ? "Buffering" : getPlaybackStatusLabel(playbackStatus)}
        </span>
        <span className="font-medium text-sm">{track.title}</span>
        <span className="text-content-muted text-xs">{track.artist}</span>
      </div>
    </div>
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
      className="flex min-w-[160px] items-center justify-between gap-2 rounded-xl border border-white/5 bg-bg-default/20 px-3 py-2 text-content-muted sm:min-w-0"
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
        <span className="wrap-break-word max-w-36 text-[10px] text-content-muted/80 uppercase tracking-[0.05em] sm:max-w-28">
          {track.title}
        </span>
        <span className="wrap-break-word max-w-36 text-[10px] text-content-muted/60 uppercase tracking-[0.05em] sm:max-w-28">
          {track.artist}
        </span>
      </div>
    </motion.div>
  );
}

function LastPlayedCard({ track }: { track: Track }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-bg-default/20 px-3 py-2 text-content-muted">
      <div className="flex items-center gap-2">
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
        <div className="noctua-text-contrast flex flex-col">
          <span className="text-[10px] text-content-muted/70 uppercase tracking-[0.05em]">Last played</span>
          <span className="text-[11px] text-content-emphasis/80">{track.title}</span>
        </div>
      </div>
      <span className="text-[10px] text-content-muted/50">{track.artist}</span>
    </div>
  );
}
