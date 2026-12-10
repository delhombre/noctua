export type BackgroundPalette = readonly [string, string, string, string, string];

const PALETTES: readonly BackgroundPalette[] = [
  ["#8d7dca", "#606080", "#2c2b36", "#1b1a22", "#3f3556"],
  ["#80ffc3", "#a6574e", "#00298a", "#0a182e", "#1b0e12"],
  ["#f57ff3", "#58426e", "#210c1c", "#3b1f35", "#12070b"],
  ["#6e7ea8", "#2e2b3d", "#1b141f", "#445160", "#2a1f2a"],
  ["#4b6b59", "#1c2a22", "#0f1412", "#2b3f35", "#243127"],
  ["#a0728e", "#3a2b35", "#180f14", "#5b4152", "#2b1c23"],
];

/** A palette for the moving background, stable for a given track and shuffle. */
export function pickBackgroundPalette(trackId: string, shuffle: number): BackgroundPalette {
  let hash = shuffle;
  for (const character of trackId) {
    hash = (hash * 31 + character.charCodeAt(0)) % 1_000_003;
  }
  return PALETTES[Math.abs(hash) % PALETTES.length] ?? PALETTES[0] ?? ["", "", "", "", ""];
}
