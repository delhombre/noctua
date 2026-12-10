import type { ReactNode } from "react";

export interface PlaybackDockProps {
  readonly canNavigate: boolean;
  readonly isFocusMode: boolean;
  readonly isMuted: boolean;
  readonly isPlaying: boolean;
  readonly isRandomBackground: boolean;
  readonly onBack: () => void;
  readonly onFocus: () => void;
  readonly onForward: () => void;
  readonly onStop: () => void;
  readonly onToggleMute: () => void;
  readonly onToggleRandomBackground: () => void;
  readonly onToggleSleep: () => void;
  readonly sleepMinutes: number | null;
}

/** The secondary controls: each one labelled, reachable by keyboard and at least 44 px wide. */
export function PlaybackDock(props: PlaybackDockProps) {
  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+12px)] left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/6 bg-bg-subtle/70 p-1.5 text-content-emphasis shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-6">
      <DockButton disabled={!props.canNavigate} label="Previous track (←)" onClick={props.onBack}>
        <ArrowGlyph direction="left" />
      </DockButton>
      <DockButton disabled={!props.isPlaying} label="Stop" onClick={props.onStop}>
        <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
          <rect fill="currentColor" height="12" rx="2" width="12" x="6" y="6" />
        </svg>
      </DockButton>
      <DockButton disabled={!props.canNavigate} label="Next track (→)" onClick={props.onForward}>
        <ArrowGlyph direction="right" />
      </DockButton>
      <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-white/10" />
      <DockButton
        isPressed={props.isMuted}
        label={props.isMuted ? "Unmute (M)" : "Mute (M)"}
        onClick={props.onToggleMute}
      >
        <VolumeGlyph isMuted={props.isMuted} />
      </DockButton>
      <DockButton
        isPressed={props.sleepMinutes !== null}
        label={props.sleepMinutes === null ? "Sleep timer (T)" : `Stops in ${props.sleepMinutes} min (T)`}
        onClick={props.onToggleSleep}
      >
        <SleepGlyph isActive={props.sleepMinutes !== null} />
        {props.sleepMinutes === null ? null : (
          <span className="absolute -top-0.5 -right-0.5 inline-flex min-w-6 items-center justify-center rounded-full bg-content-emphasis px-1 font-semibold text-[9px] text-bg-default tabular-nums leading-4">
            {props.sleepMinutes}
          </span>
        )}
      </DockButton>
      <DockButton isPressed={props.isFocusMode} label="Focus mode (F)" onClick={props.onFocus}>
        <FocusGlyph isActive={props.isFocusMode} />
      </DockButton>
      <DockButton isPressed={props.isRandomBackground} label="Ambient colours" onClick={props.onToggleRandomBackground}>
        <ThemeGlyph isActive={props.isRandomBackground} />
      </DockButton>
    </div>
  );
}

interface DockButtonProps {
  readonly children: ReactNode;
  readonly disabled?: boolean;
  /** For toggles: announced as pressed, and drawn brighter. */
  readonly isPressed?: boolean;
  readonly label: string;
  readonly onClick: () => void;
}

function DockButton({ children, disabled = false, isPressed, label, onClick }: DockButtonProps) {
  return (
    <button
      aria-label={label}
      aria-pressed={isPressed}
      className="noctua-control noctua-pressable group relative flex size-11 cursor-pointer items-center justify-center rounded-full text-content-emphasis/80 outline-none hover:bg-white/8 hover:text-content-emphasis focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent aria-pressed:bg-white/12 aria-pressed:text-content-emphasis"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
      <span
        aria-hidden="true"
        className="noctua-tooltip absolute bottom-full left-1/2 mb-2 whitespace-nowrap rounded-md bg-bg-inverted px-2 py-1 font-medium text-[11px] text-bg-default shadow-lg"
      >
        {label}
      </span>
    </button>
  );
}

function ArrowGlyph({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      className={`size-4 transition-transform duration-150 ease-out ${
        direction === "left" ? "group-hover:-translate-x-px" : "group-hover:translate-x-px"
      }`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d={direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

function ThemeGlyph({ isActive }: { isActive: boolean }) {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
      <circle cx="12" cy="12" fill="none" r="8.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" fill="currentColor" opacity={isActive ? 1 : 0.4} r="4" />
    </svg>
  );
}

function VolumeGlyph({ isMuted }: { isMuted: boolean }) {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path
        d="M12.5 5.5a1 1 0 0 0-1.7-.7L7.6 8H5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.6l3.2 3.2a1 1 0 0 0 1.7-.7v-13Z"
        fill="currentColor"
      />
      <path
        className="transition-opacity duration-150"
        d="M16 9a4 4 0 0 1 0 6"
        opacity={isMuted ? 0 : 1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path
        className="transition-opacity duration-150"
        d="M16 9.5l5 5m0-5l-5 5"
        opacity={isMuted ? 1 : 0}
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function SleepGlyph({ isActive }: { isActive: boolean }) {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
      <path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5A7 7 0 0 1 14.5 3.5z" fill="currentColor" opacity={isActive ? 1 : 0.85} />
    </svg>
  );
}

function FocusGlyph({ isActive }: { isActive: boolean }) {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
      <rect fill="none" height="14" rx="3" stroke="currentColor" strokeWidth="1.5" width="14" x="5" y="5" />
      <circle cx="12" cy="12" fill="currentColor" opacity={isActive ? 1 : 0.6} r="2.5" />
    </svg>
  );
}
