/** The invitation above the play button. It steps aside once music plays, and comes back on pause. */
export function PlayPrompt({ isVisible }: { isVisible: boolean }) {
  return (
    <div
      aria-hidden={!isVisible}
      className={`noctua-text-contrast pointer-events-none absolute bottom-full left-1/2 mb-8 flex -translate-x-1/2 flex-col items-center gap-3 text-center transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
        isVisible ? "opacity-100" : "-translate-y-1 opacity-0"
      }`}
    >
      <span className="whitespace-nowrap text-[11px] text-content-default/60 uppercase tracking-[0.2em]">
        Press play
      </span>
      <span className="hidden items-center gap-1.5 text-[11px] text-content-default/40 [@media(pointer:fine)]:flex">
        or
        <kbd className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[10px] text-content-default/60">
          Space
        </kbd>
      </span>
    </div>
  );
}
