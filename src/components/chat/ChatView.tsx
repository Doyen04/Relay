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
    deliverToOnline,
    idsOf,
    isUnreadFor,
    keyFor,
    markThreadRead,
    threadKeyOf,
} from "@/models/messaging";
import { readAttachment } from "@/lib/browser";
import ChatSidebar from "./ChatSidebar";
import ConversationPane from "./ConversationPane";
import MessageInfoPanel from "./MessageInfoPanel";
import NewChatDialog from "./NewChatDialog";
import ForwardDialog from "./ForwardDialog";

type Props = {
    person: Person;
    people: Person[];
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    notify: (text: string) => void;
    onSwitch: () => void;
};

export default function ChatView({
    person,
    people,
    messages,
    setMessages,
    notify,
    onSwitch,
}: Props) {
    const { departments, sendMessage, markRead } = useAppState();
    const [activeKey, setActiveKey] = useState("");
    const [query, setQuery] = useState("");
    const [unreadOnly, setUnreadOnly] = useState(false);
    const [infoId, setInfoId] = useState("");
    const [newChat, setNewChat] = useState(false);
    const [forwarding, setForwarding] = useState<Message | null>(null);
    const [draft, setDraft] = useState("");
    const [files, setFiles] = useState<File[]>([]);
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

    function deliverLater(messageId: string, to: Person[]) {
        const onlineIds = to.filter((p) => p.online).map((p) => p.id);
        if (!onlineIds.length) return;
        window.setTimeout(
            () =>
                setMessages((previous) =>
                    deliverToOnline(previous, messageId, onlineIds, Date.now()),
                ),
            1400,
        );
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
        const attachments: MessageAttachment[] = await Promise.all(files.map(readAttachment));
        const message = createMessage({
            from: person.id,
            to: active.ids,
            body: text,
            files: attachments,
        });
        setMessages((previous) => [...previous, message]);
        setDraft("");
        setFiles([]);
        setError("");
        if (inputRef.current) inputRef.current.style.height = "";
        try {
            await sendMessage({
                id: message.id,
                senderId: person.id,
                recipientIds: active.ids,
                body: text,
                files: attachments.map((file) => ({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    content: file.content,
                    url: file.url,
                })),
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save message.");
        }
        deliverLater(message.id, recipients as Person[]);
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
                name: file.name,
                size: file.size,
                type: file.type,
                content: file.content,
                url: file.url,
            })),
        }).catch((err) =>
            notify(err instanceof Error ? err.message : "Failed to forward message."),
        );
        deliverLater(
            message.id,
            team.filter((p) => ids.includes(p.id)),
        );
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
                onSwitch={onSwitch}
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
