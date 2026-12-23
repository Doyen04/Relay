"use client";

import type { Person } from "@/models/types";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import { iconButton } from "@/styles/ui-classes";

type Props = {
    title: string;
    other: Person | undefined;
    recipientCount: number;
    onBack: () => void;
};

export default function ChatHeader({ title, other, recipientCount, onBack }: Props) {
    return (
        <header className="flex min-h-[76px] items-center gap-3 border-b border-line px-3 sm:px-5">
            <button
                aria-label="Back to chats"
                title="Back to chats"
                className={`${iconButton} md:hidden`}
                onClick={onBack}
            >
                <Icon name="back" />
            </button>
            {other ? <Avatar person={other} presence /> : <Avatar group />}
            <div className="min-w-0 flex-1">
                <h2 className="truncate font-bold">{title}</h2>
                <p className="truncate text-sm text-muted">
                    {other
                        ? `${other.online ? "Online" : "Offline"} · ${other.role}, ${other.department}`
                        : `${recipientCount} recipients`}
                </p>
            </div>
            {other && !other.notifications && (
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-xs font-bold sm:inline-flex">
                    <Icon name="bellOff" size={14} />
                    Notifications off
                </span>
            )}
        </header>
    );
}
