/** How far an arrow key moves within the track. */
const ARROW_STEP = 0.05;

/** Where a key moves the playhead, as a ratio of the track, or undefined for keys the slider ignores. */
export const seekRatioForKey = (key: string, progress: number): number | undefined => {
  switch (key) {
    case "ArrowLeft":
      return Math.max(progress - ARROW_STEP, 0);
    case "ArrowRight":
      return Math.min(progress + ARROW_STEP, 1);
    case "Home":
      return 0;
    case "End":
      return 1;
    default:
      return;
  }
};
