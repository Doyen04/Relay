"use client";

import type { FormEvent, KeyboardEvent, RefObject } from "react";
import type { Department, Message, Person, Thread } from "@/models/types";
import { canSend } from "@/models/permissions";
import Icon from "@/components/ui/Icon";
import { primary } from "@/styles/ui-classes";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import Composer from "./Composer";

type Props = {
    active: Thread | undefined;
    person: Person;
    people: Person[];
    departments: Department[];
    other: Person | undefined;
    head: Person | undefined;
    canReply: boolean;
    infoId: string;
    draft: string;
    files: File[];
    error: string;
    uploadProgress: Record<string, number>;
    selectionMode: boolean;
    selectedMessageIds: Set<string>;
    deletingMessages: boolean;
    onToggleSelectionMode: () => void;
    onToggleMessageSelection: (messageId: string) => void;
    onStartMessageSelection: (messageId: string) => void;
    onOpenMessageContextMenu: (messageId: string, x: number, y: number) => void;
    onDeleteSelectedMessages: () => void;
    failedMessageIds: Set<string>;
    retryingMessageIds: Set<string>;
    onRetryMessage: (messageId: string) => void;
    realtimeStatus: "offline" | "connecting" | "connected" | "reconnecting";
    scrollRef: RefObject<HTMLDivElement | null>;
    inputRef: RefObject<HTMLTextAreaElement | null>;
    fileRef: RefObject<HTMLInputElement | null>;
    title: (ids: string[]) => string;
    firstName: (id: string) => string;
    name: (id: string) => string;
    onBack: () => void;
    onDraftChange: (value: string) => void;
    onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
    onSend: (event?: FormEvent) => void;
    onFileChange: (files: File[]) => void;
    onRemoveFile: (index: number) => void;
    onForward: (message: Message) => void;
    onInfo: (id: string) => void;
    onNewChat: () => void;
    onMessageHead: () => void;
};

export default function ConversationPane(props: Props) {
    const {
        active,
        person,
        people,
        departments,
        other,
        head,
        canReply,
        infoId,
        draft,
        files,
        error,
        uploadProgress,
        selectionMode,
        selectedMessageIds,
        deletingMessages,
        onToggleSelectionMode,
        onToggleMessageSelection,
        onStartMessageSelection,
        onOpenMessageContextMenu,
        onDeleteSelectedMessages,
        failedMessageIds,
        retryingMessageIds,
        onRetryMessage,
        realtimeStatus,
        scrollRef,
        inputRef,
        fileRef,
        title,
        firstName,
        name,
        onBack,
        onDraftChange,
        onKeyDown,
        onSend,
        onFileChange,
        onRemoveFile,
        onForward,
        onInfo,
        onNewChat,
        onMessageHead,
    } = props;
    const label = active ? title(active.ids) : "";
    const showHeadAction = !!head && canSend(person, head, departments);

    return (
        <section className={`${active ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
            {active ? (
                <>
                    <ChatHeader
                        title={label}
                        other={other}
                        recipientCount={active.ids.length}
                        onBack={onBack}
                    />
                    {realtimeStatus !== "connected" && (
                        <p
                            role="status"
                            className="border-b border-line bg-cream px-4 py-2 text-center text-xs font-semibold text-muted"
                        >
                            {realtimeStatus === "reconnecting"
                                ? "Reconnecting — messages are saved, and updates are checked periodically."
                                : realtimeStatus === "connecting"
                                  ? "Connecting to live messages… You can still send messages."
                                  : "Live updates are unavailable. Messages can still be sent."}
                        </p>
                    )}
                    <MessageList
                        active={active}
                        person={person}
                        people={people}
                        departments={departments}
                        infoId={infoId}
                        uploadProgress={uploadProgress}
                        selectionMode={selectionMode}
                        selectedMessageIds={selectedMessageIds}
                        deletingMessages={deletingMessages}
                        onToggleSelectionMode={onToggleSelectionMode}
                        onToggleMessageSelection={onToggleMessageSelection}
                        onStartMessageSelection={onStartMessageSelection}
                        onOpenMessageContextMenu={onOpenMessageContextMenu}
                        onDeleteSelectedMessages={onDeleteSelectedMessages}
                        failedMessageIds={failedMessageIds}
                        retryingMessageIds={retryingMessageIds}
                        onRetryMessage={onRetryMessage}
                        scrollRef={scrollRef}
                        title={title}
                        name={name}
                        onForward={onForward}
                        onInfo={onInfo}
                    />
                    <Composer
                        canReply={canReply}
                        title={label}
                        other={other}
                        firstName={firstName}
                        active={active}
                        draft={draft}
                        files={files}
                        error={error}
                        inputRef={inputRef}
                        fileRef={fileRef}
                        onDraftChange={onDraftChange}
                        onKeyDown={onKeyDown}
                        onSend={onSend}
                        onFileChange={onFileChange}
                        onRemoveFile={onRemoveFile}
                        head={head}
                        showHeadAction={showHeadAction}
                        onMessageHead={onMessageHead}
                    />
                </>
            ) : (
                <div className="grid flex-1 place-items-center p-8 text-center">
                    <div className="flex flex-col items-center gap-6">
                        <span className="grid size-16 place-items-center rounded-full bg-lilac text-violet">
                            <Icon name="chat" size={28} />
                        </span>
                        <button className={primary} onClick={onNewChat}>
                            New message
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
