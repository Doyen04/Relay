"use client";

import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import type { Person } from "@/models/types";

const railButton =
    "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-white";
const mobileItem =
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-violet";

export default function WorkspaceNavRail({
    person,
    isAdmin,
    unread,
    conversationOpen,
    onOpenWorkspace,
    onOpenAdmin,
    onSettings,
    onSignOut,
}: {
    person: Person;
    isAdmin: boolean;
    unread: number;
    conversationOpen: boolean;
    onOpenWorkspace: () => void;
    onOpenAdmin: () => void;
    onSettings: () => void;
    onSignOut: () => void;
}) {
    return (
        <>
            <nav
                aria-label="Workspace"
                aria-hidden={conversationOpen}
                inert={conversationOpen}
                className={`order-last flex w-full shrink-0 items-center overflow-hidden border-t bg-white px-2 transition-[height,opacity,transform] duration-200 ease-out motion-reduce:transition-none md:hidden ${conversationOpen ? "pointer-events-none h-0 translate-y-2 border-transparent pb-0 opacity-0" : "h-[calc(4rem+env(safe-area-inset-bottom))] translate-y-0 border-line px-2 pb-[env(safe-area-inset-bottom)] opacity-100"}`}
            >
                <button
                    type="button"
                    aria-label={`Messages${unread ? `, ${unread} unread` : ""}`}
                    aria-current="page"
                    className={`${mobileItem} text-violet`}
                    onClick={onOpenWorkspace}
                >
                    <span className="relative grid size-8 place-items-center rounded-xl bg-lilac text-violet">
                        <Icon name="chat" size={19} />
                        {unread > 0 && (
                            <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-violet px-1 text-[9px] font-bold text-white">
                                {unread}
                            </span>
                        )}
                    </span>
                    <span>Messages</span>
                </button>
                {isAdmin && (
                    <button
                        type="button"
                        aria-label="Admin dashboard"
                        className={`${mobileItem} text-muted hover:text-violet`}
                        onClick={onOpenAdmin}
                    >
                        <span className="grid size-8 place-items-center rounded-xl">
                            <Icon name="org" size={19} />
                        </span>
                        <span>Admin</span>
                    </button>
                )}
                <button
                    type="button"
                    aria-label="Account settings"
                    className={`${mobileItem} text-muted hover:text-violet`}
                    onClick={onSettings}
                >
                    <span className="grid size-8 place-items-center rounded-xl">
                        <Icon name="user" size={19} />
                    </span>
                    <span>Settings</span>
                </button>
            </nav>

            <nav
                aria-label="Workspace"
                className="order-first hidden w-[72px] shrink-0 flex-col items-center gap-2 bg-violet py-4 text-white md:flex"
            >
                <span
                    className="mb-3 grid size-10 place-items-center rounded-xl bg-cream text-violet"
                    title="Relay"
                >
                    <Icon name="layers" size={22} />
                    <span className="sr-only">Relay</span>
                </span>
                <button
                    type="button"
                    aria-label={`Messages${unread ? `, ${unread} unread` : ""}`}
                    aria-current="page"
                    title="Messages"
                    className={`${railButton} relative bg-white text-violet hover:bg-white`}
                    onClick={onOpenWorkspace}
                >
                    <Icon name="chat" />
                    {unread > 0 && (
                        <span
                            aria-hidden="true"
                            className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-violet bg-cream px-1 text-[10px] font-bold text-ink"
                        >
                            {unread}
                        </span>
                    )}
                </button>
                {isAdmin && (
                    <button
                        type="button"
                        aria-label="Admin dashboard"
                        title="Admin dashboard"
                        className={`${railButton} text-white`}
                        onClick={onOpenAdmin}
                    >
                        <Icon name="org" />
                    </button>
                )}
                <div className="mt-auto flex flex-col items-center gap-3">
                    <button
                        aria-label="Account settings"
                        title="Account settings"
                        className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        onClick={onSettings}
                    >
                        <Avatar person={person} />
                    </button>
                    <button
                        aria-label="Sign out"
                        title="Sign out"
                        className={`${railButton} text-white`}
                        onClick={onSignOut}
                    >
                        <Icon name="logout" />
                    </button>
                </div>
            </nav>
        </>
    );
}
