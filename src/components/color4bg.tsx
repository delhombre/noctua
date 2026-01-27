import type { CSSProperties } from "react";
import { useMemo } from "react";

export type Color4Palette = [string, string, string, string, string];

const mulberry32 = (seed: number) => {
  let value = seed % 2_147_483_647;
  if (value <= 0) {
    value += 2_147_483_646;
  }
  return () => {
    value = (value * 48_271) % 2_147_483_647;
    return value / 2_147_483_647;
  };
};

export const createColor4Palette = (seed: number): Color4Palette => {
  if (seed === 1) {
    return ["hsl(210 24% 22%)", "hsl(240 20% 16%)", "hsl(260 20% 24%)", "hsl(200 18% 26%)", "hsl(280 22% 18%)"];
  }

  const random = mulberry32(seed);
  const baseHue = Math.floor(random() * 360);
  const hues = Array.from({ length: 5 }, (_value, index) => (baseHue + index * 37) % 360);
  return hues.map((hue, index) => {
    const lightness = index % 2 === 0 ? 22 : 16;
    const saturation = index % 2 === 0 ? 24 : 20;
    return `hsl(${hue} ${saturation}% ${lightness}%)`;
  }) as Color4Palette;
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
