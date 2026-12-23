import { clock } from "./format";
import type { Message, MessageAttachment, MessageStatus, Thread } from "./types";

export const isUnreadFor = (m: Message, id: string) => m.to.some((r) => r.id === id && !r.read);

export const keyFor = (ids: string[]): string =>
    ids.length === 1 ? `d:${ids[0]}` : `b:${[...ids].sort().join(",")}`;
export const idsOf = (key: string): string[] => key.slice(2).split(",");
export const threadKeyOf = (m: Message, viewer: string): string =>
    m.from === viewer ? keyFor(m.to.map((r) => r.id)) : `d:${m.from}`;

export function buildThreads(messages: Message[], viewerId: string): Thread[] {
    const map = new Map<string, Message[]>();
    for (const m of messages) {
        if (m.from !== viewerId && !m.to.some((r) => r.id === viewerId)) continue;
        const key = threadKeyOf(m, viewerId);
        map.set(key, [...(map.get(key) ?? []), m]);
    }
    return [...map]
        .map(([key, list]): Thread => {
            const sorted = [...list].sort((a, b) => a.time - b.time);
            return {
                key,
                ids: idsOf(key),
                messages: sorted,
                unread: sorted.filter((m) => isUnreadFor(m, viewerId)).length,
            };
        })
        .sort(
            (a, b) =>
                b.messages[b.messages.length - 1].time - a.messages[a.messages.length - 1].time,
        );
}

export function markThreadRead(
    messages: Message[],
    key: string,
    viewerId: string,
    at: number,
): Message[] {
    return messages.map((m) =>
        threadKeyOf(m, viewerId) !== key || !isUnreadFor(m, viewerId)
            ? m
            : {
                  ...m,
                  to: m.to.map((r) =>
                      r.id === viewerId && !r.read
                          ? { ...r, delivered: r.delivered ?? at, read: at }
                          : r,
                  ),
              },
    );
}

export function deliverToOnline(
    messages: Message[],
    messageId: string,
    onlineIds: string[],
    at: number,
): Message[] {
    const online = new Set(onlineIds);
    return messages.map((m) =>
        m.id !== messageId
            ? m
            : {
                  ...m,
                  to: m.to.map((r) =>
                      online.has(r.id) && !r.delivered ? { ...r, delivered: at } : r,
                  ),
              },
    );
}

export function messageStatus(m: Message): MessageStatus {
    const total = m.to.length;
    const delivered = m.to.filter((r) => r.delivered).length;
    const read = m.to.filter((r) => r.read).length;
    if (total === 1) {
        const r = m.to[0];
        return r.read
            ? { icon: "checks", read: true, label: `Read ${clock(r.read)}` }
            : r.delivered
              ? { icon: "checks", read: false, label: "Delivered" }
              : { icon: "check", read: false, label: "Sent" };
    }
    return {
        icon: delivered === total ? "checks" : "check",
        read: read === total,
        label: read === total ? `Read by all ${total}` : `Read by ${read} of ${total}`,
    };
}

export function messagePreview(m: Message): string {
    if (m.body) return m.body;
    if (m.forwarded) return "Forwarded message";
    return m.files.length === 1 ? m.files[0].name : `${m.files.length} attachments`;
}

export function createMessage(input: {
    from: string;
    to: string[];
    body: string;
    files: MessageAttachment[];
}): Message {
    return {
        id: crypto.randomUUID(),
        from: input.from,
        to: input.to.map((id) => ({ id })),
        body: input.body,
        time: Date.now(),
        files: input.files,
    };
}

export function createForwardedMessage(input: {
    from: string;
    to: string[];
    note: string;
    original: Message;
}): Message {
    return {
        id: crypto.randomUUID(),
        from: input.from,
        to: input.to.map((id) => ({ id })),
        body: input.note.trim(),
        time: Date.now(),
        files: [...input.original.files],
        forwarded: { from: input.original.from, body: input.original.body },
    };
}
