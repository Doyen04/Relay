"use client";

import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import type { Person } from "@/models/types";

const railButton =
    "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-white";

export default function WorkspaceNavRail({
    person,
    isAdmin,
    view,
    unread,
    onOpenWorkspace,
    onOpenAdmin,
    onNotify,
    onSettings,
    onSignOut,
}: {
    person: Person;
    isAdmin: boolean;
    view: "chat" | "admin";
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
            className="flex w-16 shrink-0 flex-col items-center gap-2 bg-violet py-4 text-white sm:w-[72px]"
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
                aria-current={view === "chat" ? "page" : undefined}
                title="Messages"
                className={`${railButton} relative ${view === "chat" ? "bg-white text-violet hover:bg-white" : ""}`}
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
                    aria-current={view === "admin" ? "page" : undefined}
                    title="Admin dashboard"
                    className={`${railButton} ${view === "admin" ? "bg-white text-violet hover:bg-white" : ""}`}
                    onClick={onOpenAdmin}
                >
                    <Icon name="org" />
                </button>
            )}
            {view === "chat" && (
                <button
                    aria-label={`Notifications ${person.notifications ? "on" : "off"}. Open notification settings`}
                    title="Notifications"
                    className={railButton}
                    onClick={onNotify}
                >
                    <Icon name={person.notifications ? "bell" : "bellOff"} />
                </button>
            )}
            <div className="mt-auto flex flex-col items-center gap-3">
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
                    className={railButton}
                    onClick={onSignOut}
                >
                    <Icon name="logout" />
                </button>
            </div>
        </nav>
    );
}
