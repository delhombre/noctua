export function PlayPrompt({ isBackgroundActive }: { isBackgroundActive: boolean }) {
  return (
    <div className="absolute top-[26%] grid w-full content-start justify-items-center gap-6 px-6 py-20 text-center text-content-muted sm:top-[20%]">
      <span
        className={`noctua-text-contrast after:-translate-x-1/2 relative max-w-[16ch] text-[11px] uppercase leading-tight opacity-70 after:absolute after:top-full after:left-1/2 after:h-12 after:w-px after:bg-linear-to-b after:from-bg-default after:to-content-emphasis after:content-[''] sm:max-w-[12ch] sm:text-xs sm:after:h-16 ${
          isBackgroundActive ? "mix-blend-screen" : ""
        }`}
      >
        Click to play the music
      </span>
    </div>
  );
}
