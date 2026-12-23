"use client";

import type { Person, Thread } from "@/models/types";
import ThreadListItem from "./ThreadListItem";

type Props = {
    threads: Thread[];
    person: Person;
    people: Person[];
    activeKey: string;
    unreadOnly: boolean;
    query: string;
    title: (ids: string[]) => string;
    onOpen: (key: string) => void;
};

export default function ThreadList({
    threads,
    person,
    people,
    activeKey,
    unreadOnly,
    query,
    title,
    onOpen,
}: Props) {
    return (
        <ul className="min-h-0 flex-1 overflow-y-auto px-3 pb-2">
            {threads.map((t) => (
                <ThreadListItem
                    key={t.key}
                    thread={t}
                    person={person}
                    people={people}
                    active={t.key === activeKey}
                    title={title(t.ids)}
                    onOpen={onOpen}
                />
            ))}
            {!threads.length && (
                <li className="px-4 py-10 text-center font-bold">
                    {unreadOnly
                        ? "You’re all caught up"
                        : query.trim()
                          ? "No chats found"
                          : "No chats yet"}
                </li>
            )}
        </ul>
    );
}
