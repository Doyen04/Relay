import Icon from "@/components/ui/Icon";

export default function SignInArtwork() {
    return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#341c50] via-plum to-[#1f1030] p-8 text-cream ring-1 ring-inset ring-white/10 xl:p-11">
            {/* Subtle atmospheric lighting & masked grid texture */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-violet/45 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full bg-[#8353af]/25 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.14]"
                style={{
                    backgroundImage:
                        "radial-gradient(circle, rgba(233,220,248,0.85) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                    maskImage:
                        "radial-gradient(ellipse 75% 65% at 50% 45%, black 35%, transparent 100%)",
                    WebkitMaskImage:
                        "radial-gradient(ellipse 75% 65% at 50% 45%, black 35%, transparent 100%)",
                }}
            />

            {/* Top subtle emblem row */}
            <div className="relative flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1.5 text-xs font-semibold tracking-wide text-lilac ring-1 ring-inset ring-white/12 backdrop-blur-sm">
                    <span className="size-1.5 rounded-full bg-sand" />
                    Relay Workspace
                </span>
                <span className="grid size-8 place-items-center rounded-full bg-white/8 text-lilac ring-1 ring-inset ring-white/12">
                    <Icon name="shield" size={15} />
                </span>
            </div>

            {/* Center hero conversation preview + editorial headline */}
            <div className="relative mx-auto my-auto flex w-full max-w-[380px] flex-col gap-7 py-4">
                <div className="rounded-[24px] bg-cream-light p-5 text-ink shadow-[0_28px_60px_-18px_rgba(12,4,24,0.62)] ring-1 ring-white/60">
                    <div className="flex items-center gap-3 border-b border-line/80 pb-3.5">
                        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-violet text-xs font-bold tracking-tight text-cream shadow-sm shadow-violet/30">
                            MC
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold leading-tight text-ink">
                                Maya Chen
                            </p>
                            <p className="truncate text-xs font-medium text-placeholder">
                                Church Administration · Operations
                            </p>
                        </div>
                        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-lilac/80 px-2.5 py-1 text-[11px] font-bold text-violet">
                            <span className="size-1.5 rounded-full bg-violet" />
                            Active
                        </span>
                    </div>

                    <div className="mt-4 space-y-3">
                        <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-sand bg-cream px-3.5 py-2.5 text-[13px] leading-snug font-medium text-ink">
                            Are Monday’s Operations priorities ready for leadership?
                        </div>

                        <div className="ml-auto flex max-w-[85%] flex-col items-end gap-1">
                            <div className="rounded-2xl rounded-tr-md bg-violet px-3.5 py-2.5 text-[13px] leading-snug font-medium text-cream shadow-sm shadow-violet/25">
                                All set — shared with the team.
                            </div>
                            <span className="inline-flex items-center gap-1 pr-1 text-[11px] font-semibold text-violet">
                                <Icon name="checks" size={14} />
                                Read 09:42
                            </span>
                        </div>
                    </div>
                </div>

                <div className="space-y-1.5 text-center">
                    <h2 className="text-[clamp(1.65rem,2.3vw,2.2rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-cream">
                        Every conversation,{" "}
                        <span className="font-display font-medium italic text-lilac">
                            calmly routed.
                        </span>
                    </h2>
                </div>
            </div>

            {/* Bottom refined hairline metadata */}
            <div className="relative flex items-center justify-between border-t border-white/10 pt-4 text-[11px] font-semibold tracking-[0.06em] text-lilac/75 uppercase">
                <span>Role-checked</span>
                <span aria-hidden="true" className="size-1 rounded-full bg-lilac/35" />
                <span>Read receipts</span>
                <span aria-hidden="true" className="size-1 rounded-full bg-lilac/35" />
                <span>Department threads</span>
            </div>
        </div>
    );
}
