import { useEffect, useState } from "react";

/** The one audio element of the player, created in the browser after the first render. */
export function useAudioElement(): HTMLAudioElement | null {
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    const element = new Audio();
    // Only the length until the listener presses play: no stream is downloaded for a page left open.
    element.preload = "metadata";
    setAudio(element);

    return () => {
      element.pause();
      element.removeAttribute("src");
      element.load();
    };
  }, []);

  return audio;
}
