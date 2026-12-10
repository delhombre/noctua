import { MotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import type { FoundTracks } from "@/application/find-tracks";
import { pickBackgroundPalette } from "@/presentation/background-palette";
import { Color4Background } from "@/presentation/components/color4-background";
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
  const [isBackgroundOn, setIsBackgroundOn] = useState(false);
  const [backgroundShuffle, setBackgroundShuffle] = useState(0);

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
  const toggleBackground = () => {
    setIsBackgroundOn((current) => !current);
    setBackgroundShuffle(Math.floor(Math.random() * 10_000));
  };

  useMediaSession({
    onNext: playlist.goToNext,
    onPause: playback.pause,
    onPlay: playback.play,
    onPrevious: playlist.goToPrevious,
    playbackState: toMediaPlaybackState(playback.status),
    track,
  });

  useShortcuts({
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex size-full flex-col items-center justify-center">
        <Color4Background isActive={isBackgroundOn} palette={pickBackgroundPalette(track.id, backgroundShuffle)} />
        {isFocusMode ? null : (
          <TrackInfoPanel
            isBuffering={playback.isBuffering}
            playbackStatus={playback.status}
            track={track}
            upcomingTracks={playlist.upcoming}
          />
        )}
        <div className="relative">
          <PlayPrompt isVisible={playback.status !== "playing"} />
          <MusicToggleButton
            isLoading={playback.isBuffering}
            isPlaying={playback.status === "playing"}
            onPause={playback.pause}
            onPlay={playback.play}
          />
        </div>
        <TrackProgress
          currentTime={playback.currentTime}
          duration={playback.duration}
          isFocusMode={isFocusMode}
          onSeek={playback.seek}
          onToggleFocus={toggleFocus}
        />
        {isFocusMode ? null : (
          <PlaybackDock
            canNavigate={playlist.canNavigate}
            isFocusMode={isFocusMode}
            isMuted={playback.isMuted}
            isPlaying={playback.status === "playing"}
            isRandomBackground={isBackgroundOn}
            onBack={playlist.goToPrevious}
            onFocus={toggleFocus}
            onForward={playlist.goToNext}
            onStop={playback.stop}
            onToggleMute={playback.toggleMute}
            onToggleRandomBackground={toggleBackground}
            onToggleSleep={sleepTimer.cycle}
            sleepMinutes={sleepTimer.minutes}
          />
        )}
      </div>
    </MotionConfig>
  );
}
