import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { auth } from "@/lib/auth";
import { getMessages, markDeliveredForUserInDb, markMessagesReadInDb } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { createAuthorizedMessage } from "@/lib/message-service";
import type { Message } from "@/models/types";

type ClientSocket = Socket;
type MessageAck = { ok: true; message?: Message } | { ok: false; error: string };

type RealtimeRegistry = typeof globalThis & { __relaySocketIo?: Server };
const connectedUsers = new Map<string, number>();

export function getMessagingIo() {
    return (globalThis as RealtimeRegistry).__relaySocketIo;
}

export function attachMessagingSocket(server: HttpServer) {
    const existing = getMessagingIo();
    if (existing) return existing;

    const socketServer = new Server(server, {
        path: "/socket.io",
        maxHttpBufferSize: 1024 * 1024,
        pingInterval: 25_000,
        pingTimeout: 20_000,
    });

    (globalThis as RealtimeRegistry).__relaySocketIo = socketServer;

    socketServer.use(async (socket, next) => {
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

    socketServer.on("connection", (socket) => {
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
                    console.error("Failed to update read receipts:", error);
                    acknowledge?.({
                        ok: false,
                        error: "Unable to update read receipts. Please try again.",
                    });
                });
        });

        socket.on("message:send", (input: unknown, acknowledge?: (result: MessageAck) => void) => {
            void createAuthorizedMessage(userId, input)
                .then(({ message, created }) => {
                    if (created) {
                        socketServer
                            .to([userId, ...message.to.map((receipt) => receipt.id)])
                            .emit("message:created", message);
                    }
                    acknowledge?.({ ok: true, message });
                })
                .catch((error) => {
                    console.error("Failed to send realtime message:", error);
                    acknowledge?.({
                        ok: false,
                        error: "Unable to send your message. Please try again.",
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

    return socketServer;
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

function emitMessageUpdate(message: Message) {
    const recipients = [message.from, ...message.to.map((receipt) => receipt.id)];
    getMessagingIo()?.to(recipients).emit("message:updated", message);
}
