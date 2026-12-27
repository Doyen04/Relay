import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { auth } from "@/lib/auth";
import {
    createMessageInDb,
    getDepartments,
    getMessages,
    getPeople,
    markDeliveredForUserInDb,
    markMessagesReadInDb,
} from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { sendPushToUsers } from "@/lib/push";
import { canSend } from "@/models/permissions";
import { createMessageSchema, type CreateMessageInput } from "@/lib/validation";
import { getBlobInfo, sanitizeFilename } from "@/lib/blob";
import type { Message } from "@/models/types";

type ClientSocket = Socket;
type MessageAck = { ok: true; message?: Message } | { ok: false; error: string };

let io: Server | undefined;
const connectedUsers = new Map<string, number>();

export function getMessagingIo() {
    return io;
}

export function attachMessagingSocket(server: HttpServer) {
    if (io) return io;

    io = new Server(server, {
        path: "/socket.io",
        maxHttpBufferSize: 1024 * 1024,
        pingInterval: 25_000,
        pingTimeout: 20_000,
    });

    io.use(async (socket, next) => {
        try {
            const headers = new Headers();
            for (const [name, value] of Object.entries(socket.handshake.headers)) {
                if (typeof value === "string") headers.set(name, value);
                else if (Array.isArray(value)) headers.set(name, value.join(", "));
            }
            const session = await auth.api.getSession({ headers });
            if (!session?.user) return next(new Error("Sign in is required."));
            if (!session.user.emailVerified)
                return next(new Error("Verify your email before continuing."));
            socket.data.userId = session.user.id;
            next();
        } catch (error) {
            console.error("Socket authentication failed:", error);
            next(new Error("Unable to authenticate realtime connection."));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.data.userId as string;
        socket.join(userId);
        connectedUsers.set(userId, (connectedUsers.get(userId) ?? 0) + 1);
        void onUserConnected(userId, socket);

        socket.on("message:read", (input: unknown, acknowledge?: (result: MessageAck) => void) => {
            if (
                !Array.isArray(input) ||
                input.length > 100 ||
                input.some((id) => typeof id !== "string")
            ) {
                acknowledge?.({ ok: false, error: "Invalid read receipt request." });
                return;
            }
            void markMessagesReadInDb(input, userId)
                .then((messages) => {
                    messages.forEach(emitMessageUpdate);
                    acknowledge?.({ ok: true });
                })
                .catch((error) => {
                    acknowledge?.({
                        ok: false,
                        error:
                            error instanceof Error
                                ? error.message
                                : "Failed to update read receipts.",
                    });
                });
        });

        socket.on("message:send", (input: unknown, acknowledge?: (result: MessageAck) => void) => {
            void handleMessage(userId, input)
                .then(({ message, created }) => {
                    if (created) {
                        io?.to([userId, ...message.to.map((receipt) => receipt.id)]).emit(
                            "message:created",
                            message,
                        );
                        dispatchPush(message).catch((error) =>
                            console.error("Push dispatch failed:", error),
                        );
                    }
                    acknowledge?.({ ok: true, message });
                })
                .catch((error) => {
                    acknowledge?.({
                        ok: false,
                        error: error instanceof Error ? error.message : "Failed to send message.",
                    });
                });
        });

        socket.on("disconnect", () => {
            const remaining = Math.max(0, (connectedUsers.get(userId) ?? 1) - 1);
            if (remaining) connectedUsers.set(userId, remaining);
            else {
                connectedUsers.delete(userId);
                void prisma.user
                    .update({
                        where: { id: userId },
                        data: { online: false, lastSeenAt: new Date() },
                    })
                    .catch((error) => console.error("Failed to update socket presence:", error));
            }
        });
    });

    return io;
}

async function onUserConnected(userId: string, socket: ClientSocket) {
    try {
        await prisma.user.update({ where: { id: userId }, data: { online: true } });
        if (!connectedUsers.has(userId)) {
            await prisma.user.update({
                where: { id: userId },
                data: { online: false, lastSeenAt: new Date() },
            });
            return;
        }
        const delivered = await markDeliveredForUserInDb(userId);
        for (const message of delivered) emitMessageUpdate(message);
        socket.emit("message:sync", await getMessages(userId));
    } catch (error) {
        console.error("Failed to initialize realtime session:", error);
    }
}

async function handleMessage(userId: string, input: unknown) {
    const parsed = createMessageSchema.safeParse(input);
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Invalid message data.");
    }

    const message = parsed.data as CreateMessageInput;
    if (message.senderId !== userId) throw new Error("Sender does not match the signed-in user.");
    if (new Set(message.recipientIds).size !== message.recipientIds.length) {
        throw new Error("Remove duplicate recipients before sending.");
    }

    const [people, departments] = await Promise.all([getPeople(), getDepartments()]);
    const sender = people.find((person) => person.id === userId);
    if (!sender) throw new Error("Sender account was not found.");
    const recipients = message.recipientIds.map((id) => people.find((person) => person.id === id));
    if (recipients.some((person) => !person)) throw new Error("A recipient account was not found.");
    if (!recipients.every((person) => canSend(sender, person!, departments))) {
        throw new Error("This message breaks your organisation’s messaging rules.");
    }

    await validateAttachmentReferences(userId, message);
    return createMessageInDb(message);
}

async function validateAttachmentReferences(userId: string, message: CreateMessageInput) {
    for (const file of message.files ?? []) {
        if (!file.url || !file.pathname || file.url.startsWith("data:")) {
            throw new Error("Attachments must be uploaded before sending.");
        }
        const url = new URL(file.url);
        const urlPathname = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        if (
            url.protocol !== "https:" ||
            !url.hostname.endsWith(".public.blob.vercel-storage.com") ||
            url.username ||
            url.password ||
            url.search ||
            url.hash ||
            urlPathname !== file.pathname ||
            file.pathname.split("/").includes("..")
        ) {
            throw new Error("Attachment URL is invalid.");
        }

        if (file.id) {
            const existing = await prisma.messageAttachment.findFirst({
                where: {
                    id: file.id,
                    blobUrl: file.url,
                    blobPathname: file.pathname,
                    message: {
                        OR: [
                            { senderId: userId },
                            { recipients: { some: { recipientId: userId } } },
                        ],
                    },
                },
                select: { id: true },
            });
            if (!existing)
                throw new Error("You can only forward attachments from messages you can access.");
            continue;
        }

        const ownerPrefix = `attachments/${sanitizeFilename(userId)}/`;
        if (!file.pathname.startsWith(ownerPrefix)) {
            throw new Error("Attachment was not uploaded by your account.");
        }
        const blob = await getBlobInfo(file.url);
        if (blob.pathname !== file.pathname || blob.size !== file.size) {
            throw new Error("Uploaded attachment details do not match.");
        }
    }
}

function emitMessageUpdate(message: Message) {
    const recipients = [message.from, ...message.to.map((receipt) => receipt.id)];
    io?.to(recipients).emit("message:updated", message);
}

async function dispatchPush(message: Message) {
    const sender = await prisma.user.findUnique({
        where: { id: message.from },
        select: { name: true },
    });
    const recipientIds = message.to.map((receipt) => receipt.id);
    const preview =
        message.body.trim() ||
        (message.files.length ? `Sent ${message.files.length} attachment(s)` : "New message");
    await sendPushToUsers(recipientIds, {
        title: sender ? `${sender.name} · Relay` : "New Relay message",
        body: preview.slice(0, 140),
        url: "/workspace",
        tag: `relay-${message.id}`,
    });
}
