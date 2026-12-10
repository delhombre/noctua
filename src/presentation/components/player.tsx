import { MotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import type { FoundTracks } from "@/application/find-tracks";
import { AmbientGlow } from "@/presentation/components/ambient-glow";
import { FocusHint } from "@/presentation/components/focus-hint";
import { MusicToggleButton } from "@/presentation/components/music-toggle-button";
import { PlayPrompt } from "@/presentation/components/play-prompt";
import { PlaybackDock } from "@/presentation/components/playback-dock";
import { TrackInfoPanel } from "@/presentation/components/track-info-panel";
import { TrackProgress } from "@/presentation/components/track-progress";
import { useAudioElement } from "@/presentation/hooks/use-audio-element";
import { useMediaSession } from "@/presentation/hooks/use-media-session";
import { usePlayback } from "@/presentation/hooks/use-playback";
import { type LoadTracks, usePlaylist } from "@/presentation/hooks/use-playlist";
import { usePreloadedTrack } from "@/presentation/hooks/use-preloaded-track";
import { useShortcuts } from "@/presentation/hooks/use-shortcuts";
import { useSleepTimer } from "@/presentation/hooks/use-sleep-timer";
import { useTrackFades } from "@/presentation/hooks/use-track-fades";
import { toMediaPlaybackState } from "@/presentation/media-session";
import { isNextTrackDue } from "@/presentation/preload-timing";

export interface PlayerProps {
  readonly initialTracks: FoundTracks;
  readonly loadTracks: LoadTracks;
}

/** The listening room: one audio element, the queue, and the controls around them. */
export function Player({ initialTracks, loadTracks }: PlayerProps) {
  const audio = useAudioElement();
  const playlist = usePlaylist(initialTracks, loadTracks);
  const playback = usePlayback({ audio, onEnded: playlist.goToNext, track: playlist.track, turn: playlist.turn });
  const sleepTimer = useSleepTimer(playback.stop);
  const [isFocusMode, setIsFocusMode] = useState(false);

  useTrackFades(audio);
  usePreloadedTrack(isNextTrackDue(playback) ? playlist.nextTrack : undefined);

  const { markHeard, track } = playlist;
  useEffect(() => {
    if (playback.status === "playing" && track) {
      markHeard(track.id);
    }
  }, [markHeard, playback.status, track]);

  const togglePlay = playback.status === "playing" ? playback.pause : playback.play;
  const toggleFocus = () => setIsFocusMode((current) => !current);
  const exitFocus = () => setIsFocusMode(false);

  useMediaSession({
    onNext: playlist.goToNext,
    onPause: playback.pause,
    onPlay: playback.play,
    onPrevious: playlist.goToPrevious,
    playbackState: toMediaPlaybackState(playback.status),
    track,
  });

  useShortcuts({
    "exit-focus": exitFocus,
    focus: toggleFocus,
    mute: playback.toggleMute,
    next: playlist.goToNext,
    prev: playlist.goToPrevious,
    sleep: sleepTimer.cycle,
    "toggle-play": togglePlay,
  });

  if (!track) {
    return null;
  }

  const isPlaying = playback.status === "playing";

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex size-full flex-col items-center justify-center">
        <AmbientGlow isPlaying={isPlaying} track={track} />
        {/* Focus mode hides every control: only the music and its glow stay. Esc or F brings them back. */}
        <div
          className={`transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
            isFocusMode ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          inert={isFocusMode}
        >
          <TrackInfoPanel
            isBuffering={playback.isBuffering}
            playbackStatus={playback.status}
            track={track}
            upcomingTracks={playlist.upcoming}
          />
          <div className="fixed inset-0 m-auto flex size-fit items-center justify-center">
            <div className="relative">
              <PlayPrompt isVisible={!isPlaying} />
              <MusicToggleButton
                isLoading={playback.isBuffering}
                isPlaying={isPlaying}
                onPause={playback.pause}
                onPlay={playback.play}
              />
            </div>
          </div>
          <TrackProgress currentTime={playback.currentTime} duration={playback.duration} onSeek={playback.seek} />
          <PlaybackDock
            canNavigate={playlist.canNavigate}
            isMuted={playback.isMuted}
            onBack={playlist.goToPrevious}
            onFocus={toggleFocus}
            onForward={playlist.goToNext}
            onStop={playback.stop}
            onToggleMute={playback.toggleMute}
            onToggleSleep={sleepTimer.cycle}
            sleepMinutes={sleepTimer.minutes}
          />
        </div>
        <FocusHint isFocusMode={isFocusMode} onExit={exitFocus} />
      </div>
    </MotionConfig>
  );
}
