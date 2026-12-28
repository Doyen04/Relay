"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import type { Message, Person } from "@/models/types";
import { messageStatus } from "@/models/messaging";
import { clock } from "@/models/format";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import AttachmentCard from "./AttachmentCard";
import MessageStatus from "./MessageStatus";

type Props = {
    message: Message;
    uploadProgress: Record<string, number>;
    selectionMode: boolean;
    selectable: boolean;
    selected: boolean;
    onToggleSelection: () => void;
    onStartSelection: () => void;
    onOpenContextMenu: (messageId: string, x: number, y: number) => void;
    mine: boolean;
    grouped: boolean;
    sender?: Person;
    name: (id: string) => string;
    highlighted: boolean;
    failed: boolean;
    retrying: boolean;
    canForward: boolean;
    onForward: () => void;
    onInfo: () => void;
    onRetry: () => void;
};

export default function MessageBubble({
    message: m,
    uploadProgress,
    selectionMode,
    selectable,
    selected,
    onToggleSelection,
    onStartSelection,
    onOpenContextMenu,
    mine,
    grouped,
    sender,
    name,
    highlighted,
    failed,
    retrying,
    canForward,
    onForward,
    onInfo,
    onRetry,
}: Props) {
    const status = mine && !failed ? messageStatus(m) : undefined;
    const holdTimer = useRef<number | null>(null);
    const pointerStart = useRef<{ x: number; y: number } | null>(null);
    const lastPointerWasTouch = useRef(false);

    function clearHoldTimer() {
        if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
        holdTimer.current = null;
        pointerStart.current = null;
    }

    useEffect(() => clearHoldTimer, []);

    function onPointerDown(event: PointerEvent<HTMLDivElement>) {
        lastPointerWasTouch.current = event.pointerType === "touch";
        if (event.pointerType !== "touch") return;
        if (!selectable || selectionMode) return;
        if (event.target instanceof Element && event.target.closest("a, button, input")) return;
        pointerStart.current = { x: event.clientX, y: event.clientY };
        holdTimer.current = window.setTimeout(() => {
            holdTimer.current = null;
            pointerStart.current = null;
            onStartSelection();
        }, 500);
    }

    function onPointerMove(event: PointerEvent<HTMLDivElement>) {
        const start = pointerStart.current;
        if (
            start &&
            (Math.abs(event.clientX - start.x) > 10 || Math.abs(event.clientY - start.y) > 10)
        ) {
            clearHoldTimer();
        }
    }

    function onContextMenu(event: MouseEvent<HTMLDivElement>) {
        event.preventDefault();
        if (lastPointerWasTouch.current) return;
        onOpenContextMenu(m.id, event.clientX, event.clientY);
    }

    return (
        <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={clearHoldTimer}
            onPointerCancel={clearHoldTimer}
            onPointerLeave={clearHoldTimer}
            onContextMenu={onContextMenu}
            className={`flex items-end gap-2 ${mine ? "justify-end" : ""} ${grouped ? "mt-1" : "mt-4"}`}
        >
            {!mine &&
                (grouped ? (
                    <span className="w-8 shrink-0" />
                ) : (
                    <Avatar person={sender} size="sm" />
                ))}
            {mine && selectionMode && selectable && (
                <label className="mb-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-cream">
                    <input
                        type="checkbox"
                        checked={selected}
                        onChange={onToggleSelection}
                        aria-label={`Select message sent ${clock(m.time)}`}
                        className="size-4 cursor-pointer accent-violet"
                    />
                </label>
            )}
            <div
                className={`flex min-w-0 max-w-[min(82%,36rem)] flex-col ${mine ? "items-end" : "items-start"}`}
            >
                <div
                    className={`min-w-0 max-w-full rounded-[22px] px-4 py-2.5 ${mine ? "rounded-br-md bg-violet text-white" : "rounded-bl-md border border-sand bg-cream text-ink"} ${highlighted || selected ? "ring-2 ring-violet ring-offset-2" : ""}`}
                >
                    {m.forwarded && (
                        <div
                            className={`mb-2 border-l-2 pl-3 ${mine ? "border-white/70" : "border-violet"}`}
                        >
                            <p className="flex items-center gap-1 text-xs font-bold">
                                <Icon name="forward" size={13} />
                                Forwarded from {name(m.forwarded.from)}
                            </p>
                            <p className="mt-0.5 text-sm leading-5 break-words whitespace-pre-wrap">
                                {m.forwarded.body}
                            </p>
                        </div>
                    )}
                    {m.body && (
                        <p className="text-[15px] leading-6 break-words whitespace-pre-wrap">
                            {m.body}
                        </p>
                    )}
                    {m.files.map((file, index) => (
                        <AttachmentCard
                            key={file.id}
                            file={file}
                            mine={mine}
                            progress={uploadProgress[`${m.id}:${index}`]}
                        />
                    ))}
                </div>
                <div className="mt-0.5 flex items-center gap-1 px-1 text-xs text-muted">
                    <time dateTime={new Date(m.time).toISOString()}>{clock(m.time)}</time>
                    {m.editedAt && <span className="ml-1">Edited</span>}
                    {failed && (
                        <>
                            <span className="ml-1 font-semibold text-danger">Not sent</span>
                            <button
                                type="button"
                                onClick={onRetry}
                                disabled={retrying}
                                className="ml-1 min-h-8 cursor-pointer rounded-md px-1 font-bold text-violet underline-offset-2 hover:underline disabled:cursor-wait disabled:opacity-60"
                            >
                                {retrying ? "Retrying…" : "Retry"}
                            </button>
                        </>
                    )}
                    {status && <MessageStatus status={status} onInfo={onInfo} />}
                    {canForward && (
                        <button
                            type="button"
                            aria-label="Forward to my team"
                            title="Forward to my team"
                            onClick={onForward}
                            className="ml-1 grid size-8 cursor-pointer place-items-center rounded-full hover:bg-lilac"
                        >
                            <Icon name="forward" size={16} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
