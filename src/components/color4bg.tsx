import type { CSSProperties } from "react";
import { useMemo } from "react";

export type Color4Palette = [string, string, string, string, string];

export const createBackgroundSeed = (params: { index: number; entropy: number }) => params.entropy + params.index * 997;

const palettePresets: Color4Palette[] = [
  ["#8d7dca", "#606080", "#2c2b36", "#1b1a22", "#3f3556"],
  ["#80ffc3", "#a6574e", "#00298a", "#0a182e", "#1b0e12"],
  ["#f57ff3", "#58426e", "#210c1c", "#3b1f35", "#12070b"],
  ["#6e7ea8", "#2e2b3d", "#1b141f", "#445160", "#2a1f2a"],
  ["#4b6b59", "#1c2a22", "#0f1412", "#2b3f35", "#243127"],
  ["#a0728e", "#3a2b35", "#180f14", "#5b4152", "#2b1c23"],
];

export const createColor4Palette = (seed: number): Color4Palette => {
  if (seed === 1) {
    return ["#80ffc3", "#a6574e", "#00298a", "#0a182e", "#1b0e12"];
  }

  const paletteIndex = Math.abs(seed) % palettePresets.length;
  return palettePresets[paletteIndex] ?? palettePresets[0];
};

export const Color4Background = ({ seed, isActive }: { seed: number; isActive: boolean }) => {
  const palette = useMemo(() => createColor4Palette(seed), [seed]);
  const style = {
    "--c1": palette[0],
    "--c2": palette[1],
    "--c3": palette[2],
    "--c4": palette[3],
    "--c5": palette[4],
    opacity: isActive ? 1 : 0,
  } as CSSProperties;

  return (
    <div
      aria-hidden
      className="color4bg -z-10 pointer-events-none absolute inset-0 transition-opacity duration-700"
      style={style}
    />
  );
};
