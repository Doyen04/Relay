"use client";

import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type Dispatch,
    type FormEvent,
    type KeyboardEvent,
    type SetStateAction,
} from "react";
import { upload as uploadBlobClient } from "@vercel/blob/client";
import { useAppState } from "@/components/AppStateProvider";
import type { Message, MessageAttachment, Person, Thread } from "@/models/types";
import { directHead } from "@/models/organization";
import { canSend, canReplyTo, departmentMembers, selectableRecipients } from "@/models/permissions";
import {
    buildThreads,
    createForwardedMessage,
    createMessage,
    idsOf,
    isUnreadFor,
    keyFor,
    markThreadRead,
    threadKeyOf,
} from "@/models/messaging";

import ChatSidebar from "./ChatSidebar";
import ConversationPane from "./ConversationPane";
import MessageInfoPanel from "./MessageInfoPanel";
import Modal from "@/components/ui/Modal";
import { secondary } from "@/styles/ui-classes";
import NewChatDialog from "./NewChatDialog";
import ForwardDialog from "./ForwardDialog";
import MessageContextMenu from "./MessageContextMenu";

type UploadedAttachment = {
    name: string;
    size: number;
    type: string;
    url: string;
    pathname: string;
};

type FailedSend = {
    body: string;
    files: File[];
    recipientIds: string[];
};

function sanitizeUploadName(value: string) {
    return (
        value
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9._-]+/g, "-")
            .replace(/^-+|-+$/g, "") || "file"
    );
}

function uploadAttachment(userId: string, file: File, onProgress: (percentage: number) => void) {
    const pathname = `attachments/${sanitizeUploadName(userId)}/${Date.now()}-${crypto.randomUUID()}-${sanitizeUploadName(file.name)}`;
    return uploadBlobClient(pathname, file, {
        access: "private",
        contentType: file.type || "application/octet-stream",
        handleUploadUrl: "/api/blob/client-upload",
        multipart: true,
        onUploadProgress: ({ percentage }) => onProgress(Math.round(percentage)),
    }).then((blob) => ({
        name: file.name,
        size: file.size,
        type: blob.contentType || file.type || "application/octet-stream",
        url: blob.url,
        pathname: blob.pathname,
    }));
}

type Props = {
    person: Person;
    people: Person[];
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    notify: (text: string) => void;
    onConversationOpenChange: (isOpen: boolean) => void;
};

export default function ChatView({
    person,
    people,
    messages,
    setMessages,
    notify,
    onConversationOpenChange,
}: Props) {
    const { departments, sendMessage, markRead, realtimeStatus } = useAppState();
    const [activeKey, setActiveKey] = useState("");
    const [query, setQuery] = useState("");
    const [unreadOnly, setUnreadOnly] = useState(false);
    const [infoId, setInfoId] = useState("");
    const [newChat, setNewChat] = useState(false);
    const [forwarding, setForwarding] = useState<Message | null>(null);
    const [contextMenu, setContextMenu] = useState<{
        messageId: string;
        x: number;
        y: number;
    } | null>(null);
    const [editingMessage, setEditingMessage] = useState<Message | null>(null);
    const [editBody, setEditBody] = useState("");
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);
    const [draft, setDraft] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [failedSends, setFailedSends] = useState<Record<string, FailedSend>>({});
    const [retryingIds, setRetryingIds] = useState<Set<string>>(new Set());
    const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedMessageIds, setSelectedMessageIds] = useState<Set<string>>(new Set());
    const [deletingMessages, setDeletingMessages] = useState(false);
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
    const retryingRef = useRef(new Set<string>());
    const uploadedFilesRef = useRef(new Map<string, Array<UploadedAttachment | undefined>>());
    const [error, setError] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const find = (id: string) => people.find((p) => p.id === id);
    const name = (id: string) => find(id)?.name ?? "Former member";
    const firstName = (id: string) => name(id).split(" ")[0];
    const team = departmentMembers(person, people, departments);
    const head = directHead(person, people, departments);
    const choices = selectableRecipients(person, people, departments);

    const threads = useMemo(() => buildThreads(messages, person.id), [messages, person.id]);

    const active: Thread | undefined =
        threads.find((t) => t.key === activeKey) ??
        (activeKey
            ? { key: activeKey, ids: idsOf(activeKey), messages: [], unread: 0 }
            : undefined);
    const recipients = active?.ids.map(find) ?? [];
    const canReply =
        !!active &&
        recipients.length === active.ids.length &&
        canReplyTo(person, recipients as Person[], departments);
    const other = active?.ids.length === 1 ? recipients[0] : undefined;
    const infoMessage = active?.messages.find((m) => m.id === infoId && m.from === person.id);
    const contextMessage = contextMenu
        ? messages.find((message) => message.id === contextMenu.messageId)
        : undefined;
    const canEditContextMessage =
        !!contextMessage &&
        contextMessage.from === person.id &&
        !failedSends[contextMessage.id] &&
        !retryingIds.has(contextMessage.id);
    const contextMenuItems = contextMessage
        ? [
              ...(canEditContextMessage
                  ? [
                        {
                            label: "Edit message",
                            onSelect: () => editMessage(contextMessage),
                        },
                        {
                            label: "Select message",
                            onSelect: () => startMessageSelection(contextMessage.id),
                        },
                        {
                            label: "Delete message",
                            danger: true,
                            onSelect: () => requestDeleteMessage(contextMessage.id),
                        },
                        {
                            label: "Message info",
                            onSelect: () => setInfoId(contextMessage.id),
                        },
                    ]
                  : []),
              ...(contextMessage.body
                  ? [
                        {
                            label: "Copy text",
                            onSelect: () => void copyMessageText(contextMessage.body),
                        },
                    ]
                  : []),
              ...(contextMessage.files.length
                  ? [
                        {
                            label: "Copy attachment names",
                            onSelect: () =>
                                void copyMessageText(
                                    contextMessage.files.map((file) => file.name).join("\n"),
                                ),
                        },
                    ]
                  : []),
              ...(contextMessage.from !== person.id &&
              person.role === "Department head" &&
              team.length > 0
                  ? [
                        {
                            label: "Forward to my team",
                            onSelect: () => setForwarding(contextMessage),
                        },
                    ]
                  : []),
          ]
        : [];

    useEffect(() => {
        onConversationOpenChange(Boolean(activeKey));
    }, [activeKey, onConversationOpenChange]);

    useEffect(() => {
        const el = scrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [activeKey, active?.messages.length]);

    function title(ids: string[]) {
        if (ids.length === 1) return name(ids[0]);
        if (team.length === ids.length && team.every((p) => ids.includes(p.id)))
            return `${person.department} team`;
        return ids.map(firstName).join(", ");
    }

    const q = query.trim().toLowerCase();
    const shown = threads.filter(
        (t) =>
            (!unreadOnly || t.unread > 0) &&
            (!q ||
                title(t.ids).toLowerCase().includes(q) ||
                t.messages.some((m) => m.body.toLowerCase().includes(q))),
    );
    const unreadTotal = threads.reduce((sum, t) => sum + t.unread, 0);

    function open(key: string) {
        setActiveKey(key);
        setInfoId("");
        setDraft("");
        setFiles([]);
        setError("");
        setSelectionMode(false);
        setSelectedMessageIds(new Set());
        const unreadIds = messages
            .filter((m) => threadKeyOf(m, person.id) === key && isUnreadFor(m, person.id))
            .map((m) => m.id);
        const at = Date.now();
        setMessages((previous) => markThreadRead(previous, key, person.id, at));
        if (unreadIds.length) {
            void markRead(person.id, unreadIds).catch((err) =>
                console.error("Failed to mark thread read:", err),
            );
        }
    }

    async function deliver(
        message: Message,
        body: string,
        selectedFiles: File[],
        recipientIds: string[],
    ) {
        if (retryingRef.current.has(message.id)) return;
        retryingRef.current.add(message.id);
        setRetryingIds((previous) => new Set(previous).add(message.id));

        try {
            const cachedUploads = uploadedFilesRef.current.get(message.id) ?? [];
            uploadedFilesRef.current.set(message.id, cachedUploads);
            const uploaded: UploadedAttachment[] = [];
            for (const [index, file] of selectedFiles.entries()) {
                let attachment = cachedUploads[index];
                if (!attachment) {
                    const progressKey = `${message.id}:${index}`;
                    setUploadProgress((previous) => ({ ...previous, [progressKey]: 0 }));
                    attachment = await uploadAttachment(person.id, file, (percentage) => {
                        setUploadProgress((previous) => ({
                            ...previous,
                            [progressKey]: percentage,
                        }));
                    });
                    cachedUploads[index] = attachment;
                }
                uploaded.push(attachment);
            }

            const savedMessage = await sendMessage({
                id: message.id,
                senderId: person.id,
                recipientIds,
                body,
                files: uploaded.map((file) => ({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    url: file.url,
                    pathname: file.pathname,
                })),
            });
            setMessages((previous) => {
                const index = previous.findIndex((item) => item.id === savedMessage.id);
                if (index < 0) return [...previous, savedMessage].sort((a, b) => a.time - b.time);
                return previous.map((item) => (item.id === savedMessage.id ? savedMessage : item));
            });
            uploadedFilesRef.current.delete(message.id);
            setFailedSends((previous) => {
                const next = { ...previous };
                delete next[message.id];
                return next;
            });
            setUploadProgress((previous) => {
                const next = { ...previous };
                for (let index = 0; index < selectedFiles.length; index++) {
                    delete next[`${message.id}:${index}`];
                }
                return next;
            });
            message.files.forEach((file) => {
                if (file.url?.startsWith("blob:")) {
                    window.setTimeout(() => URL.revokeObjectURL(file.url!), 1000);
                }
            });
        } catch (err) {
            setUploadProgress((previous) => {
                const next = { ...previous };
                for (let index = 0; index < selectedFiles.length; index++) {
                    delete next[`${message.id}:${index}`];
                }
                return next;
            });
            console.error("Failed to send message with attachments:", err);
            setFailedSends((previous) => ({
                ...previous,
                [message.id]: { body, files: selectedFiles, recipientIds },
            }));
        } finally {
            retryingRef.current.delete(message.id);
            setRetryingIds((previous) => {
                const next = new Set(previous);
                next.delete(message.id);
                return next;
            });
        }
    }

    async function send(event?: FormEvent) {
        event?.preventDefault();
        if (!active) return;
        const text = draft.trim();
        if (!text && !files.length) return;
        if (!recipients.every((r) => r && canSend(person, r, departments)))
            return setError(
                "This message breaks your organisation’s messaging rules, so it wasn’t sent.",
            );

        const selectedFiles = files;
        const previews: MessageAttachment[] = selectedFiles.map((file) => ({
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            type: file.type || "application/octet-stream",
            url: URL.createObjectURL(file),
        }));
        const message = createMessage({
            from: person.id,
            to: active.ids,
            body: text,
            files: previews,
        });
        setMessages((previous) => [...previous, message]);
        setDraft("");
        setFiles([]);
        setError("");
        if (inputRef.current) inputRef.current.style.height = "";
        await deliver(message, text, selectedFiles, active.ids);
    }

    function retryMessage(messageId: string) {
        const failed = failedSends[messageId];
        const message = messages.find((item) => item.id === messageId);
        if (failed && message) {
            void deliver(message, failed.body, failed.files, failed.recipientIds);
        }
    }

    function forward(ids: string[], note: string) {
        if (!forwarding || !ids.length || ids.some((id) => !team.some((p) => p.id === id))) return;
        const message = createForwardedMessage({
            from: person.id,
            to: ids,
            note,
            original: forwarding,
        });
        setMessages((previous) => [...previous, message]);
        void sendMessage({
            id: message.id,
            senderId: person.id,
            recipientIds: ids,
            body: note.trim(),
            forwardedFromUserId: forwarding.from,
            forwardedBody: forwarding.body,
            files: forwarding.files.map((file) => ({
                id: file.id,
                name: file.name,
                size: file.size,
                type: file.type,
                url: file.url,
                pathname: file.pathname,
            })),
        }).catch((err) => {
            console.error("Failed to forward message:", err);
            setMessages((previous) => previous.filter((item) => item.id !== message.id));
            notify("We couldn't forward that message. Please try again.");
        });

        setForwarding(null);
        open(keyFor(ids));
        notify(`Forwarded to ${ids.length === 1 ? name(ids[0]) : `${ids.length} people`}.`);
    }

    function onKey(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
        }
    }

    function onFileChange(selected: File[]) {
        setFiles((previous) => [...previous, ...selected]);
    }

    function removeFile(index: number) {
        setFiles((previous) => previous.filter((_, i) => i !== index));
    }

    function toggleSelectionMode() {
        setSelectionMode((previous) => !previous);
        setSelectedMessageIds(new Set());
    }

    function startMessageSelection(messageId: string) {
        const message = messages.find((item) => item.id === messageId);
        if (
            !message ||
            message.from !== person.id ||
            failedSends[messageId] ||
            retryingRef.current.has(messageId)
        ) {
            return;
        }
        setSelectionMode(true);
        setSelectedMessageIds(new Set([messageId]));
    }

    function toggleMessageSelection(messageId: string) {
        const message = messages.find((item) => item.id === messageId);
        if (
            !message ||
            message.from !== person.id ||
            failedSends[messageId] ||
            retryingRef.current.has(messageId)
        ) {
            return;
        }
        setSelectedMessageIds((previous) => {
            const next = new Set(previous);
            if (next.has(messageId)) next.delete(messageId);
            else next.add(messageId);
            return next;
        });
    }

    async function copyMessageText(value: string) {
        try {
            await navigator.clipboard.writeText(value);
            notify("Copied to clipboard.");
        } catch (error) {
            console.error("Failed to copy message content:", error);
            notify("We couldn't copy that content.");
        }
    }

    function openMessageContextMenu(messageId: string, x: number, y: number) {
        const menuWidth = 208;
        const menuHeight = 280;
        setContextMenu({
            messageId,
            x: Math.max(8, Math.min(x, window.innerWidth - menuWidth - 8)),
            y: Math.max(8, Math.min(y, window.innerHeight - menuHeight - 8)),
        });
    }

    function editMessage(message: Message) {
        setEditingMessage(message);
        setEditBody(message.body);
        setEditError("");
    }

    function requestDeleteMessage(messageId: string) {
        setSelectionMode(true);
        setSelectedMessageIds(new Set([messageId]));
        setDeleteConfirmationOpen(true);
    }

    async function saveMessageEdit() {
        if (!editingMessage || savingEdit) return;
        const body = editBody.trim();
        if (!body && !editingMessage.files.length && !editingMessage.forwarded?.body) {
            setEditError("Add text or keep an attachment in the message.");
            return;
        }

        setSavingEdit(true);
        setEditError("");
        try {
            const response = await fetch("/api/messages", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messageId: editingMessage.id, body }),
            });
            if (!response.ok) throw new Error("Message edit failed.");
            const updated = (await response.json()) as Message;
            setMessages((previous) =>
                previous.map((message) => (message.id === updated.id ? updated : message)),
            );
            setEditingMessage(null);
            notify("Message updated.");
        } catch (error) {
            console.error("Failed to edit message:", error);
            setEditError("We couldn’t save that edit. Please try again.");
        } finally {
            setSavingEdit(false);
        }
    }

    function requestDeleteSelectedMessages() {
        if (selectedMessageIds.size && !deletingMessages) setDeleteConfirmationOpen(true);
    }

    async function deleteSelectedMessages() {
        const messageIds = [...selectedMessageIds];
        if (!messageIds.length || deletingMessages) return;

        setDeletingMessages(true);
        try {
            const response = await fetch("/api/messages", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messageIds }),
            });
            if (!response.ok) throw new Error("Message deletion failed.");
            const result = (await response.json()) as { messageIds: string[] };
            const deleted = new Set(result.messageIds);
            setMessages((previous) => previous.filter((message) => !deleted.has(message.id)));
            setSelectionMode(false);
            setSelectedMessageIds(new Set());
            setDeleteConfirmationOpen(false);
            notify(result.messageIds.length === 1 ? "Message deleted." : "Messages deleted.");
        } catch (error) {
            console.error("Failed to delete selected messages:", error);
            notify("We couldn't delete those messages. Please try again.");
        } finally {
            setDeletingMessages(false);
        }
    }

    return (
        <>
            <ChatSidebar
                person={person}
                people={people}
                shown={shown}
                activeKey={activeKey}
                query={query}
                setQuery={setQuery}
                unreadOnly={unreadOnly}
                setUnreadOnly={setUnreadOnly}
                unreadTotal={unreadTotal}
                onNewChat={() => setNewChat(true)}
                onOpen={open}
                title={title}
            />
            <ConversationPane
                active={active}
                person={person}
                people={people}
                departments={departments}
                other={other}
                head={head}
                canReply={canReply}
                infoId={infoId}
                draft={draft}
                files={files}
                error={error}
                uploadProgress={uploadProgress}
                selectionMode={selectionMode}
                selectedMessageIds={selectedMessageIds}
                deletingMessages={deletingMessages}
                onToggleSelectionMode={toggleSelectionMode}
                onToggleMessageSelection={toggleMessageSelection}
                onStartMessageSelection={startMessageSelection}
                onOpenMessageContextMenu={openMessageContextMenu}
                onDeleteSelectedMessages={requestDeleteSelectedMessages}
                failedMessageIds={new Set(Object.keys(failedSends))}
                retryingMessageIds={retryingIds}
                onRetryMessage={retryMessage}
                realtimeStatus={realtimeStatus}
                scrollRef={scrollRef}
                inputRef={inputRef}
                fileRef={fileRef}
                title={title}
                firstName={firstName}
                name={name}
                onBack={() => setActiveKey("")}
                onDraftChange={setDraft}
                onKeyDown={onKey}
                onSend={send}
                onFileChange={onFileChange}
                onRemoveFile={removeFile}
                onForward={(m) => setForwarding(m)}
                onInfo={(id) => setInfoId(id)}
                onNewChat={() => setNewChat(true)}
                onMessageHead={() => {
                    if (head && canSend(person, head, departments)) open(keyFor([head.id]));
                }}
            />
            {contextMenu && contextMessage && (
                <MessageContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    items={contextMenuItems}
                    onClose={() => setContextMenu(null)}
                />
            )}
            {infoMessage && (
                <MessageInfoPanel
                    message={infoMessage}
                    people={people}
                    onClose={() => setInfoId("")}
                />
            )}
            {newChat && (
                <NewChatDialog
                    person={person}
                    choices={choices}
                    onClose={() => setNewChat(false)}
                    onStart={(ids) => {
                        setNewChat(false);
                        open(keyFor(ids));
                        window.setTimeout(() => inputRef.current?.focus(), 0);
                    }}
                />
            )}
            {editingMessage && (
                <Modal
                    title="Edit message"
                    close={() => {
                        if (!savingEdit) setEditingMessage(null);
                    }}
                >
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            void saveMessageEdit();
                        }}
                    >
                        <textarea
                            autoFocus
                            value={editBody}
                            onChange={(event) => setEditBody(event.target.value)}
                            maxLength={5000}
                            rows={5}
                            aria-label="Message text"
                            className="w-full resize-y rounded-xl border border-line px-3 py-2.5 text-sm leading-6 outline-none focus:border-violet"
                        />
                        {editError && (
                            <p role="alert" className="mt-2 text-sm font-medium text-danger">
                                {editError}
                            </p>
                        )}
                        <div className="mt-4 flex justify-end gap-2 border-t border-line pt-4">
                            <button
                                type="button"
                                className={secondary}
                                onClick={() => setEditingMessage(null)}
                                disabled={savingEdit}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={
                                    savingEdit ||
                                    (!editBody.trim() &&
                                        !editingMessage.files.length &&
                                        !editingMessage.forwarded?.body)
                                }
                                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-violet px-5 py-2 text-sm font-bold text-white hover:bg-plum disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {savingEdit ? "Saving…" : "Save changes"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
            {deleteConfirmationOpen && (
                <Modal
                    title="Delete selected messages?"
                    close={() => {
                        if (!deletingMessages) setDeleteConfirmationOpen(false);
                    }}
                >
                    <p className="text-sm leading-6 text-muted">
                        Delete{" "}
                        {selectedMessageIds.size === 1
                            ? "this message"
                            : `these ${selectedMessageIds.size} messages`}{" "}
                        for everyone? This can’t be undone.
                    </p>
                    <div className="mt-5 flex justify-end gap-2 border-t border-line pt-4">
                        <button
                            type="button"
                            className={secondary}
                            onClick={() => setDeleteConfirmationOpen(false)}
                            disabled={deletingMessages}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-danger px-5 py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            onClick={() => void deleteSelectedMessages()}
                            disabled={deletingMessages}
                        >
                            {deletingMessages ? "Deleting…" : "Delete for everyone"}
                        </button>
                    </div>
                </Modal>
            )}
            {forwarding && (
                <ForwardDialog
                    message={forwarding}
                    sender={name(forwarding.from)}
                    team={team}
                    onClose={() => setForwarding(null)}
                    onForward={forward}
                />
            )}
        </>
    );
}
