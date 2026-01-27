export function PlayPrompt({ isBackgroundActive }: { isBackgroundActive: boolean }) {
  return (
    <div className="absolute top-[20%] grid content-start justify-items-center gap-6 py-20 text-center text-content-muted">
      <span
        className={`after:-translate-x-1/2 relative max-w-[12ch] text-xs uppercase leading-tight opacity-60 after:absolute after:top-full after:left-1/2 after:h-16 after:w-px after:bg-linear-to-b after:from-bg-default after:to-content-emphasis after:content-[''] ${
          isBackgroundActive ? "mix-blend-screen" : ""
        }`}
      >
        Click to play the music
      </span>
    </div>
  );
}
