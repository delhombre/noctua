import { motion } from "motion/react";
import Image from "next/image";
import type { Track } from "@/music/domain/track";
import { getPlaybackStatusLabel, type PlaybackStatus } from "@/music/ui/playback-status";

export function TrackInfoPanel({
  playbackStatus,
  track,
  upcomingTracks,
}: {
  playbackStatus: PlaybackStatus;
  track: Track;
  upcomingTracks: Track[];
}) {
  return (
    <div className="absolute top-8 right-8 flex flex-col items-end gap-3 text-content-emphasis">
      <NowPlayingCard playbackStatus={playbackStatus} track={track} />
      {upcomingTracks.length > 0 ? <UpcomingTracksList tracks={upcomingTracks} /> : null}
    </div>
  );
}

function NowPlayingCard({ playbackStatus, track }: { playbackStatus: PlaybackStatus; track: Track }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-bg-subtle/70 p-3 backdrop-blur">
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
      <div className="flex flex-col text-right">
        <span className="text-content-muted text-xs uppercase tracking-[0.05em]">
          {getPlaybackStatusLabel(playbackStatus)}
        </span>
        <span className="font-medium text-sm">{track.title}</span>
        <span className="text-content-muted text-xs">{track.artist}</span>
      </div>
    </div>
  );
}

function UpcomingTracksList({ tracks }: { tracks: Track[] }) {
  return (
    <div className="flex flex-col gap-2 text-right">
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
      className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-bg-default/20 px-3 py-2 text-content-muted"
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
      <div className="flex flex-col text-right">
        <span className="wrap-break-word max-w-28 text-[10px] text-content-muted/70 uppercase tracking-[0.05em]">
          {track.title}
        </span>
        <span className="wrap-break-word max-w-28 text-[10px] text-content-muted/40 uppercase tracking-[0.05em]">
          {track.artist}
        </span>
      </div>
    </motion.div>
  );
}
