"use client";

import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import type { Person } from "@/models/types";

const railButton =
    "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-white";

export default function WorkspaceNavRail({
    person,
    isAdmin,

    unread,
    onOpenWorkspace,
    onOpenAdmin,
    onNotify,
    onSettings,
    onSignOut,
}: {
    person: Person;
    isAdmin: boolean;

    unread: number;
    onOpenWorkspace: () => void;
    onOpenAdmin: () => void;
    onNotify: () => void;
    onSettings: () => void;
    onSignOut: () => void;
}) {
    return (
        <nav
            aria-label="Main"
            className="order-last flex h-[calc(4rem+env(safe-area-inset-bottom))] w-full shrink-0 flex-row items-center justify-around border-t border-white/15 bg-violet px-2 pt-2 pb-[env(safe-area-inset-bottom)] text-white md:order-first md:h-auto md:w-[72px] md:flex-col md:justify-start md:gap-2 md:border-0 md:px-0 md:py-4"
        >
            <span
                className="hidden size-10 place-items-center rounded-xl bg-cream text-violet md:mb-3 md:grid"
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
            <button
                aria-label={`Notifications ${person.notifications ? "on" : "off"}. Open notification settings`}
                title="Notifications"
                className={`${railButton} text-white`}
                onClick={onNotify}
            >
                <Icon name={person.notifications ? "bell" : "bellOff"} />
            </button>
            <div className="ml-auto flex flex-row items-center gap-1 md:ml-0 md:mt-auto md:flex-col md:gap-3">
                <button
                    aria-label="Account settings"
                    title="Account settings"
                    className="cursor-pointer rounded-full ring-2 ring-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
    );
}
