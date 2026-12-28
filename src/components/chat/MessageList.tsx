"use client";

import { Fragment, type RefObject } from "react";
import type { Department, Message, Person, Thread } from "@/models/types";
import { dayLabel } from "@/models/format";
import { departmentMembers } from "@/models/permissions";
import Avatar from "@/components/ui/Avatar";
import MessageBubble from "./MessageBubble";

type Props = {
    active: Thread;
    person: Person;
    people: Person[];
    departments: Department[];
    infoId: string;
    uploadProgress: Record<string, number>;
    failedMessageIds: Set<string>;
    retryingMessageIds: Set<string>;
    onRetryMessage: (messageId: string) => void;
    scrollRef: RefObject<HTMLDivElement | null>;
    title: (ids: string[]) => string;
    name: (id: string) => string;
    onForward: (message: Message) => void;
    onInfo: (id: string) => void;
};

export default function MessageList({
    active,
    person,
    people,
    departments,
    infoId,
    uploadProgress,
    failedMessageIds,
    retryingMessageIds,
    onRetryMessage,
    scrollRef,
    title,
    name,
    onForward,
    onInfo,
}: Props) {
    const find = (id: string) => people.find((p) => p.id === id);
    const canForward =
        person.role === "Department head" &&
        departmentMembers(person, people, departments).length > 0;
    return (
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6">
            <div className="mx-auto max-w-3xl">
                {!active.messages.length && (
                    <div className="flex flex-col items-center gap-3 py-16">
                        {active.ids.length === 1 ? (
                            <Avatar person={find(active.ids[0])} />
                        ) : (
                            <Avatar group />
                        )}
                        <p className="font-bold">{title(active.ids)}</p>
                    </div>
                )}
                {active.messages.map((m, i) => {
                    const previous = active.messages[i - 1];
                    const newDay = !previous || dayLabel(previous.time) !== dayLabel(m.time);
                    const grouped =
                        !newDay && previous.from === m.from && m.time - previous.time < 5 * 60_000;
                    const mine = m.from === person.id;
                    return (
                        <Fragment key={m.id}>
                            {newDay && (
                                <div className="my-5 flex justify-center">
                                    <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold">
                                        {dayLabel(m.time)}
                                    </span>
                                </div>
                            )}
                            <MessageBubble
                                message={m}
                                uploadProgress={uploadProgress}
                                mine={mine}
                                grouped={grouped}
                                sender={find(m.from)}
                                name={name}
                                highlighted={m.id === infoId}
                                failed={failedMessageIds.has(m.id)}
                                retrying={retryingMessageIds.has(m.id)}
                                canForward={!mine && canForward}
                                onForward={() => onForward(m)}
                                onInfo={() => onInfo(m.id)}
                                onRetry={() => onRetryMessage(m.id)}
                            />
                        </Fragment>
                    );
                })}
            </div>
        </div>
    );
}
