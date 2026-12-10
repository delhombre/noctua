import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { describeLicense } from "@/domain/license";
import type { Track, TrackCredit } from "@/domain/track";
import { getPlaybackStatusLabel, type PlaybackStatus } from "@/presentation/playback-status";
import { pickTrackPalette } from "@/presentation/track-palette";

export interface TrackInfoPanelProps {
  readonly isBuffering: boolean;
  readonly playbackStatus: PlaybackStatus;
  readonly track: Track;
  readonly upcomingTracks: readonly Track[];
}

/**
 * A track change is occasional and worth noticing. The next track's cover travels from the list
 * into the card (a shared layout id), its title rises in from a blur, the old one leaves upward,
 * and the list closes the gap while the newcomer at its end slides in, one after the other.
 */
const SPRING = { bounce: 0, duration: 0.5, type: "spring" } as const;
const LEAVE = { duration: 0.18, ease: [0.4, 0, 1, 1] } as const;
const STAGGER_SECONDS = 0.05;

export function TrackInfoPanel({ isBuffering, playbackStatus, track, upcomingTracks }: TrackInfoPanelProps) {
  return (
    <div className="absolute top-4 left-1/2 z-10 flex w-[min(92vw,340px)] -translate-x-1/2 flex-col gap-4 text-content-emphasis sm:top-8 sm:right-8 sm:left-auto sm:translate-x-0">
      <LayoutGroup>
        <section
          aria-label="Now playing"
          className="rounded-2xl border border-white/6 bg-bg-subtle/60 p-3 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div className="flex items-center gap-3" key={track.id}>
              <TrackCover size="large" track={track} />
              <motion.div
                animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
                className="noctua-text-contrast flex min-w-0 flex-col"
                exit={{ filter: "blur(4px)", opacity: 0, transition: LEAVE, y: -8 }}
                initial={{ filter: "blur(4px)", opacity: 0, y: 8 }}
                transition={{ ...SPRING, delay: 0.06 }}
              >
                <span className="text-[10px] text-content-default/50 uppercase tracking-[0.18em]">
                  {isBuffering ? "Loading" : getPlaybackStatusLabel(playbackStatus)}
                </span>
                <span className="truncate font-medium text-sm">{track.title}</span>
                <span className="truncate text-content-default/60 text-xs">{track.artist}</span>
                {track.credit ? <TrackCreditLine credit={track.credit} /> : null}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </section>
        {upcomingTracks.length > 0 ? <UpcomingTracksList tracks={upcomingTracks} /> : null}
      </LayoutGroup>
    </div>
  );
}

/** The track's artwork, or, when Jamendo has none, a soft tile in the track's own colours. */
function TrackCover({ size, track }: { size: "large" | "small"; track: Track }) {
  const dimension = size === "large" ? 48 : 28;
  const shape = size === "large" ? "size-12 rounded-xl" : "size-7 rounded-lg";

  const [first, second, third] = pickTrackPalette(track.id);

  return (
    <motion.span
      aria-hidden="true"
      className={`${shape} block shrink-0 overflow-hidden ring-1 ring-white/10`}
      layoutId={`cover-${track.id}`}
      style={{ background: `radial-gradient(circle at 30% 25%, ${first}, ${second} 55%, ${third})` }}
      transition={SPRING}
    >
      {track.imageUrl ? (
        <img alt="" className="size-full object-cover" height={dimension} src={track.imageUrl} width={dimension} />
      ) : null}
    </motion.span>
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
          {tracks.map((track, index) => (
            <motion.li
              animate={{ filter: "blur(0px)", opacity: 1, x: 0 }}
              className="flex items-center gap-2.5 py-1"
              exit={{ filter: "blur(4px)", opacity: 0, transition: LEAVE }}
              initial={{ filter: "blur(4px)", opacity: 0, x: 12 }}
              key={track.id}
              layout="position"
              transition={{ ...SPRING, delay: index * STAGGER_SECONDS }}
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
