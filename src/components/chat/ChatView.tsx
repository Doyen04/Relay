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
import NewChatDialog from "./NewChatDialog";
import ForwardDialog from "./ForwardDialog";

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

function uploadAttachment(file: File, onProgress: (percentage: number) => void) {
    return new Promise<UploadedAttachment>((resolve, reject) => {
        const form = new FormData();
        form.set("kind", "attachment");
        form.set("file", file);

        const request = new XMLHttpRequest();
        request.open("POST", "/api/blob/upload");
        request.responseType = "json";
        request.upload.onprogress = (event) => {
            if (event.lengthComputable && event.total > 0) {
                onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
            }
        };
        request.onload = () => {
            if (request.status < 200 || request.status >= 300 || !request.response) {
                console.error("Attachment upload request failed:", {
                    fileSize: file.size,
                    fileType: file.type,
                    status: request.status,
                });
                reject(new Error("Attachment upload failed."));
                return;
            }

            const blob = request.response as {
                url: string;
                pathname: string;
                contentType: string;
                size: number;
            };
            onProgress(100);
            resolve({
                name: file.name,
                size: blob.size,
                type: blob.contentType,
                url: blob.url,
                pathname: blob.pathname,
            });
        };
        request.onerror = () => reject(new Error("Attachment upload failed."));
        request.onabort = () => reject(new Error("Attachment upload was cancelled."));
        request.send(form);
    });
}

type Props = {
    person: Person;
    people: Person[];
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    notify: (text: string) => void;
};

export default function ChatView({ person, people, messages, setMessages, notify }: Props) {
    const { departments, sendMessage, markRead, realtimeStatus } = useAppState();
    const [activeKey, setActiveKey] = useState("");
    const [query, setQuery] = useState("");
    const [unreadOnly, setUnreadOnly] = useState(false);
    const [infoId, setInfoId] = useState("");
    const [newChat, setNewChat] = useState(false);
    const [forwarding, setForwarding] = useState<Message | null>(null);
    const [draft, setDraft] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [failedSends, setFailedSends] = useState<Record<string, FailedSend>>({});
    const [retryingIds, setRetryingIds] = useState<Set<string>>(new Set());
    const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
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
                    attachment = await uploadAttachment(file, (percentage) => {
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
