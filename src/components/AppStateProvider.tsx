"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type Dispatch,
    type ReactNode,
    type SetStateAction,
} from "react";
import { authClient } from "@/lib/auth-client";
import { io, type Socket } from "socket.io-client";
import type { AvatarTone, Department, Message, Person, Role } from "@/models/types";

type CreateDepartmentPayload = {
    name: string;
    parent?: string;
};

type CreateUserPayload = {
    name: string;
    email: string;
    title?: string;
    bio?: string;
    department: string;
    role?: Role;
    notifications?: boolean;
    avatarColor?: AvatarTone;
    avatarImage?: string;
};

type UpdateUserPayload = {
    name?: string;
    email?: string;
    title?: string | null;
    bio?: string | null;
    department?: string;
    role?: Role;
    isAdmin?: boolean;
    notifications?: boolean;
    online?: boolean;
    avatarColor?: AvatarTone;
    avatarImage?: string | null;
};

type SendMessagePayload = {
    id?: string;
    senderId: string;
    recipientIds: string[];
    body: string;
    forwardedFromUserId?: string;
    forwardedBody?: string;
    files?: Array<{
        id?: string;
        name: string;
        size: number;
        type: string;
        url?: string;
        pathname?: string;
    }>;
};

type AppState = {
    departments: Department[];
    people: Person[];
    setPeople: Dispatch<SetStateAction<Person[]>>;
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    user: string;
    loading: boolean;
    sessionPending: boolean;
    realtimeStatus: "offline" | "connecting" | "connected" | "reconnecting";
    error: string;
    refreshData: () => Promise<void>;
    signOut: () => Promise<void>;
    createDepartment: (payload: CreateDepartmentPayload) => Promise<Department>;
    createUser: (payload: CreateUserPayload) => Promise<Person>;
    updateUser: (id: string, payload: UpdateUserPayload) => Promise<Person>;
    deleteUser: (id: string) => Promise<void>;
    assignHead: (department: string, userId: string) => Promise<Person[]>;
    sendMessage: (payload: SendMessagePayload) => Promise<Message>;
    markRead: (viewerId: string, messageIds: string[]) => Promise<void>;
};

const AppStateContext = createContext<AppState | null>(null);

export function useAppState() {
    const value = useContext(AppStateContext);
    if (!value) throw new Error("useAppState must be used within AppStateProvider");
    return value;
}

async function readError(response: Response, fallback: string) {
    const body = await response.json().catch(() => null);
    return typeof body?.error === "string" ? body.error : fallback;
}

type SocketAck = { ok: boolean; error?: string; message?: Message };

class RejectedSocketRequest extends Error {}

function emitSocketOnce(socket: Socket, event: string, payload: unknown): Promise<SocketAck> {
    if (!socket.connected) return Promise.reject(new Error("Realtime connection is not ready."));
    return new Promise((resolve, reject) => {
        socket.timeout(5000).emit(event, payload, (error: Error | null, response: SocketAck) => {
            if (error) reject(error);
            else resolve(response);
        });
    });
}

export default function AppStateProvider({ children }: { children: ReactNode }) {
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const user = session?.user?.id ?? "";
    const [departments, setDepartments] = useState<Department[]>([]);
    const [people, setPeople] = useState<Person[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [realtimeStatus, setRealtimeStatus] = useState<AppState["realtimeStatus"]>("offline");
    const socketRef = useRef<Socket | null>(null);

    const refreshData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await fetch("/api/bootstrap", { cache: "no-store" });
            if (!response.ok) {
                throw new Error(await readError(response, "Failed to load workspace data."));
            }
            const data = (await response.json()) as {
                departments: Department[];
                people: Person[];
                messages: Message[];
            };
            setDepartments(data.departments);
            setPeople(data.people);
            setMessages(data.messages);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load workspace data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshData();
    }, [refreshData, user]);

    useEffect(() => {
        if (!user) {
            setRealtimeStatus("offline");
            return;
        }

        const socket = io({
            autoConnect: false,
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 500,
            reconnectionDelayMax: 5000,
            timeout: 20000,
        });
        socketRef.current = socket;
        setRealtimeStatus("connecting");

        const mergeMessage = (message: Message) => {
            setMessages((previous) => {
                const index = previous.findIndex((item) => item.id === message.id);
                if (index < 0) return [...previous, message].sort((a, b) => a.time - b.time);
                return previous.map((item) => (item.id === message.id ? message : item));
            });
        };
        const onConnect = () => setRealtimeStatus("connected");
        const onDisconnect = () => setRealtimeStatus("reconnecting");
        const onSync = (incoming: Message[]) => incoming.forEach(mergeMessage);
        const onDeleted = (event: { messageIds?: string[] }) => {
            if (!Array.isArray(event?.messageIds)) return;
            const deletedIds = new Set(event.messageIds);
            setMessages((previous) => previous.filter((message) => !deletedIds.has(message.id)));
        };
        let polling = false;
        const pollMessages = async () => {
            if (socket.connected || polling) return;
            polling = true;
            try {
                const response = await fetch("/api/messages", { cache: "no-store" });
                if (response.ok) {
                    const incoming = (await response.json()) as Message[];
                    incoming.forEach(mergeMessage);
                }
            } catch {
                // Realtime and HTTP polling retry independently while the network recovers.
            } finally {
                polling = false;
            }
        };
        const pollTimer = window.setInterval(() => void pollMessages(), 5000);

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        socket.on("connect_error", onDisconnect);
        socket.on("message:created", mergeMessage);
        socket.on("message:updated", mergeMessage);
        socket.on("message:sync", onSync);
        socket.on("message:deleted", onDeleted);
        socket.connect();

        return () => {
            window.clearInterval(pollTimer);
            socket.disconnect();
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.off("connect_error", onDisconnect);
            socket.off("message:created", mergeMessage);
            socket.off("message:updated", mergeMessage);
            socket.off("message:sync", onSync);
            socket.off("message:deleted", onDeleted);
            if (socketRef.current === socket) socketRef.current = null;
        };
    }, [user]);

    const signOut = useCallback(async () => {
        socketRef.current?.disconnect();
        socketRef.current = null;
        setRealtimeStatus("offline");
        await authClient.signOut();
    }, []);

    const createDepartment = useCallback(
        async (payload: CreateDepartmentPayload): Promise<Department> => {
            const response = await fetch("/api/departments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!response.ok) {
                throw new Error(await readError(response, "Failed to create department."));
            }
            const created = (await response.json()) as Department;
            setDepartments((previous) =>
                [...previous, created].sort((a, b) => a.name.localeCompare(b.name)),
            );
            return created;
        },
        [],
    );

    const createUser = useCallback(async (payload: CreateUserPayload): Promise<Person> => {
        const response = await fetch("/api/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            throw new Error(await readError(response, "Failed to create user."));
        }
        const created = (await response.json()) as Person;
        setPeople((previous) =>
            [...previous, created].sort((a, b) => a.name.localeCompare(b.name)),
        );
        return created;
    }, []);

    const updateUser = useCallback(
        async (id: string, payload: UpdateUserPayload): Promise<Person> => {
            const response = await fetch(`/api/users/${encodeURIComponent(id)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!response.ok) {
                throw new Error(await readError(response, "Failed to update user."));
            }
            const updated = (await response.json()) as Person;
            setPeople((previous) =>
                previous
                    .map((p) => (p.id === id ? updated : p))
                    .sort((a, b) => a.name.localeCompare(b.name)),
            );
            return updated;
        },
        [],
    );

    const deleteUser = useCallback(async (id: string): Promise<void> => {
        const response = await fetch(`/api/users/${encodeURIComponent(id)}`, {
            method: "DELETE",
        });
        if (!response.ok) {
            throw new Error(await readError(response, "Failed to delete user."));
        }
        setPeople((previous) => previous.filter((p) => p.id !== id));
    }, []);

    const assignHead = useCallback(
        async (department: string, userId: string): Promise<Person[]> => {
            const response = await fetch("/api/departments/head", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ department, userId }),
            });
            if (!response.ok) {
                throw new Error(await readError(response, "Failed to assign department head."));
            }
            const data = (await response.json()) as { people: Person[] };
            setPeople(data.people);
            return data.people;
        },
        [],
    );

    const sendMessage = useCallback(async (payload: SendMessagePayload): Promise<Message> => {
        const socket = socketRef.current;
        let created: Message | undefined;

        if (socket?.connected) {
            try {
                const result = await emitSocketOnce(socket, "message:send", payload);
                if (!result.ok) {
                    throw new RejectedSocketRequest(result.error ?? "Message was rejected.");
                }
                created = result.message;
            } catch (error) {
                if (error instanceof RejectedSocketRequest) throw error;
            }
        }

        if (!created) {
            const response = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!response.ok) {
                throw new Error(await readError(response, "We couldn’t send your message."));
            }
            created = (await response.json()) as Message;
        }

        setMessages((previous) => {
            const index = previous.findIndex((item) => item.id === created!.id);
            if (index < 0) return [...previous, created!].sort((a, b) => a.time - b.time);
            return previous.map((item) => (item.id === created!.id ? created! : item));
        });
        return created;
    }, []);

    const markRead = useCallback(
        async (viewerId: string, messageIds: string[]): Promise<void> => {
            if (messageIds.length === 0) return;
            if (viewerId !== user) throw new Error("You can only update your own read receipts.");
            const socket = socketRef.current;
            if (socket?.connected) {
                try {
                    const result = await emitSocketOnce(socket, "message:read", messageIds);
                    if (result.ok) return;
                } catch {
                    // Fall through to the authenticated HTTP path if the socket is unavailable.
                }
            }

            const response = await fetch("/api/messages/read", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ viewerId, messageIds }),
            });
            if (!response.ok) {
                throw new Error(await readError(response, "Failed to update read receipts."));
            }
        },
        [user],
    );

    return (
        <AppStateContext.Provider
            value={{
                departments,
                people,
                setPeople,
                messages,
                setMessages,
                user,
                loading,
                sessionPending,
                realtimeStatus,
                error,
                refreshData,
                signOut,
                createDepartment,
                createUser,
                updateUser,
                deleteUser,
                assignHead,
                sendMessage,
                markRead,
            }}
        >
            {children}
        </AppStateContext.Provider>
    );
}
