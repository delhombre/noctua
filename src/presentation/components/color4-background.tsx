import type { CSSProperties } from "react";
import type { BackgroundPalette } from "@/presentation/background-palette";

/** Slow, blurred colour fields behind the player; hidden unless the listener turns them on. */
export function Color4Background({ isActive, palette }: { isActive: boolean; palette: BackgroundPalette }) {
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
      className="color4bg pointer-events-none absolute inset-0 -z-10 transition-opacity duration-700"
      style={style}
    />
  );
}
