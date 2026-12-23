"use client";

import type { Person, Thread } from "@/models/types";
import { messagePreview, messageStatus } from "@/models/messaging";
import { listTime } from "@/models/format";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";

type Props = {
    thread: Thread;
    person: Person;
    people: Person[];
    active: boolean;
    title: string;
    onOpen: (key: string) => void;
};

export default function ThreadListItem({
    thread: t,
    person,
    people,
    active,
    title,
    onOpen,
}: Props) {
    const last = t.messages[t.messages.length - 1];
    const mine = last.from === person.id;
    const contact = t.ids.length === 1 ? people.find((p) => p.id === t.ids[0]) : undefined;
    const status = mine ? messageStatus(last) : undefined;
    return (
        <li>
            <button
                onClick={() => onOpen(t.key)}
                aria-current={active ? "true" : undefined}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors ${active ? "bg-lilac" : "hover:bg-cream"}`}
            >
                {contact ? <Avatar person={contact} presence /> : <Avatar group />}
                <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate font-bold">{title}</span>
                        <span
                            className={`shrink-0 text-xs ${t.unread ? "font-bold text-violet" : "text-muted"}`}
                        >
                            {listTime(last.time)}
                        </span>
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span
                            className={`flex min-w-0 items-center gap-1 text-sm ${t.unread ? "font-semibold text-ink" : "text-muted"}`}
                        >
                            {status && (
                                <span className={status.read ? "text-violet" : ""}>
                                    <Icon name={status.icon} size={15} />
                                </span>
                            )}
                            <span className="truncate">
                                {mine ? "You: " : ""}
                                {messagePreview(last)}
                            </span>
                        </span>
                        {t.unread > 0 && (
                            <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-violet px-1.5 text-xs font-bold text-white">
                                {t.unread}
                                <span className="sr-only"> unread</span>
                            </span>
                        )}
                    </span>
                </span>
            </button>
        </li>
    );
}
