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
    selectionMode: boolean;
    selectedMessageIds: Set<string>;
    deletingMessages: boolean;
    onToggleSelectionMode: () => void;
    onToggleMessageSelection: (messageId: string) => void;
    onDeleteSelectedMessages: () => void;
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
    selectionMode,
    selectedMessageIds,
    deletingMessages,
    onToggleSelectionMode,
    onToggleMessageSelection,
    onDeleteSelectedMessages,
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
    const hasSelectableMessages = active.messages.some(
        (message) =>
            message.from === person.id &&
            !failedMessageIds.has(message.id) &&
            !retryingMessageIds.has(message.id),
    );
    return (
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6">
            <div className="mx-auto max-w-3xl">
                {(selectionMode || hasSelectableMessages) && (
                    <div className="sticky top-0 z-10 mb-2 flex min-h-10 items-center gap-2 bg-white/95 py-1 backdrop-blur">
                        {selectionMode ? (
                            <>
                                <span className="mr-auto text-xs font-semibold text-muted">
                                    {selectedMessageIds.size} selected
                                </span>
                                <button
                                    type="button"
                                    onClick={onDeleteSelectedMessages}
                                    disabled={!selectedMessageIds.size || deletingMessages}
                                    className="min-h-9 rounded-full bg-danger-soft px-3 text-xs font-bold text-danger disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {deletingMessages ? "Deleting…" : "Delete"}
                                </button>
                                <button
                                    type="button"
                                    onClick={onToggleSelectionMode}
                                    disabled={deletingMessages}
                                    className="min-h-9 rounded-full border border-line px-3 text-xs font-semibold hover:bg-cream disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={onToggleSelectionMode}
                                className="ml-auto min-h-9 rounded-full border border-line px-3 text-xs font-semibold hover:bg-cream"
                            >
                                Select messages
                            </button>
                        )}
                    </div>
                )}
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
                    const selectable =
                        mine && !failedMessageIds.has(m.id) && !retryingMessageIds.has(m.id);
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
                                selectionMode={selectionMode}
                                selectable={selectable}
                                selected={selectedMessageIds.has(m.id)}
                                onToggleSelection={() => onToggleMessageSelection(m.id)}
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
