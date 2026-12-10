import { AnimatePresence, motion } from "motion/react";
import { describeLicense } from "@/domain/license";
import type { Track, TrackCredit } from "@/domain/track";
import { pickBackgroundPalette } from "@/presentation/background-palette";
import { getPlaybackStatusLabel, type PlaybackStatus } from "@/presentation/playback-status";

export interface TrackInfoPanelProps {
  readonly isBuffering: boolean;
  readonly playbackStatus: PlaybackStatus;
  readonly track: Track;
  readonly upcomingTracks: readonly Track[];
}

/** A track change is occasional and worth noticing: the new one fades in where the old one was. */
const SWAP_TRANSITION = { duration: 0.24, ease: [0.23, 1, 0.32, 1] } as const;

export function TrackInfoPanel({ isBuffering, playbackStatus, track, upcomingTracks }: TrackInfoPanelProps) {
  return (
    <div className="absolute top-4 left-1/2 z-10 flex w-[min(92vw,340px)] -translate-x-1/2 flex-col gap-4 text-content-emphasis sm:top-8 sm:right-8 sm:left-auto sm:translate-x-0">
      <section
        aria-label="Now playing"
        className="rounded-2xl border border-white/6 bg-bg-subtle/60 p-3 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
            exit={{ opacity: 0, transition: { duration: 0.15 }, y: -4 }}
            initial={{ opacity: 0, y: 4 }}
            key={track.id}
            transition={SWAP_TRANSITION}
          >
            <TrackCover size="large" track={track} />
            <div className="noctua-text-contrast flex min-w-0 flex-col">
              <span className="text-[10px] text-content-default/50 uppercase tracking-[0.18em]">
                {isBuffering ? "Loading" : getPlaybackStatusLabel(playbackStatus)}
              </span>
              <span className="truncate font-medium text-sm">{track.title}</span>
              <span className="truncate text-content-default/60 text-xs">{track.artist}</span>
              {track.credit ? <TrackCreditLine credit={track.credit} /> : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
      {upcomingTracks.length > 0 ? <UpcomingTracksList tracks={upcomingTracks} /> : null}
    </div>
  );
}

/** The track's artwork, or, when Jamendo has none, a soft tile in the track's own colours. */
function TrackCover({ size, track }: { size: "large" | "small"; track: Track }) {
  const dimension = size === "large" ? 48 : 28;
  const shape = size === "large" ? "size-12 rounded-xl" : "size-7 rounded-lg";

  if (track.imageUrl) {
    return (
      <img
        alt=""
        className={`${shape} shrink-0 object-cover ring-1 ring-white/10`}
        height={dimension}
        src={track.imageUrl}
        width={dimension}
      />
    );
  }

  const [first, second, third] = pickBackgroundPalette(track.id, 0);
  return (
    <span
      aria-hidden="true"
      className={`${shape} shrink-0 ring-1 ring-white/10`}
      style={{ background: `radial-gradient(circle at 30% 25%, ${first}, ${second} 55%, ${third})` }}
    />
  );
}

const creditLinkClass =
  "underline decoration-white/20 underline-offset-2 transition-colors duration-150 hover:text-content-emphasis hover:decoration-white/60";

/** The licence and the Jamendo page of the track: Creative Commons BY asks every player to credit the work. */
function TrackCreditLine({ credit }: { credit: TrackCredit }) {
  // An unnamed licence still gets a link: attribution asks for the licence to be indicated.
  const licenseName = credit.licenseUrl ? (describeLicense(credit.licenseUrl) ?? "Licence") : undefined;

  if (!(credit.licenseUrl || credit.trackUrl)) {
    return null;
  }

  return (
    <span className="mt-0.5 flex items-center gap-1.5 text-2xs text-content-default/40">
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

function UpcomingTracksList({ tracks }: { tracks: readonly Track[] }) {
  return (
    <section aria-label="Up next" className="noctua-text-contrast hidden flex-col gap-1 px-1 sm:flex">
      <h2 className="mb-1 text-[10px] text-content-default/40 uppercase tracking-[0.18em]">Up next</h2>
      <ol className="flex flex-col gap-1">
        <AnimatePresence initial={false} mode="popLayout">
          {tracks.map((track) => (
            <motion.li
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2.5 py-1"
              exit={{ opacity: 0, transition: { duration: 0.15 }, y: -4 }}
              initial={{ opacity: 0, y: 4 }}
              key={track.id}
              layout="position"
              transition={SWAP_TRANSITION}
            >
              <TrackCover size="small" track={track} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-content-default/70 text-xs">{track.title}</span>
                <span className="truncate text-2xs text-content-default/40">{track.artist}</span>
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}
