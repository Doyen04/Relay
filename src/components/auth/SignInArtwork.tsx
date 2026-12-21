export default function SignInArtwork() {
  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-6 text-cream">
      <div className="w-full rounded-3xl bg-cream/10 p-5 ring-1 ring-white/15 backdrop-blur-xs">
        <div className="flex items-center gap-3 pb-4 border-b border-white/12">
          <span className="grid size-9 place-items-center rounded-xl bg-cream text-violet font-bold text-xs">MC</span>
          <div className="space-y-1.5">
            <div className="h-2 w-24 rounded-full bg-cream/90"/>
            <div className="h-1.5 w-14 rounded-full bg-lilac/60"/>
          </div>
          <span className="ml-auto size-2 rounded-full bg-lilac"/>
        </div>
        <div className="mt-4 space-y-3">
          <div className="w-4/5 rounded-2xl rounded-tl-md bg-white px-4 py-3 shadow-xs">
            <div className="h-2 w-full rounded-full bg-ink/15"/>
            <div className="mt-2 h-2 w-2/3 rounded-full bg-ink/10"/>
          </div>
          <div className="ml-auto w-3/4 rounded-2xl rounded-tr-md bg-lilac px-4 py-3">
            <div className="h-2 w-full rounded-full bg-violet/35"/>
            <div className="mt-2 h-2 w-1/2 rounded-full bg-violet/20"/>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-lilac/90">
        <span className="size-1.5 rounded-full bg-lilac"/>
        <span>Role-checked</span>
        <span className="opacity-40">·</span>
        <span>Read receipts</span>
      </div>
    </div>
  );
}
