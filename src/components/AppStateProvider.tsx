"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type Dispatch,
    type ReactNode,
    type SetStateAction,
} from "react";
import { authClient } from "@/lib/auth-client";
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
        name: string;
        size: number;
        type: string;
        url?: string;
        content?: string;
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

export default function AppStateProvider({ children }: { children: ReactNode }) {
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const user = session?.user?.id ?? "";
    const [departments, setDepartments] = useState<Department[]>([]);
    const [people, setPeople] = useState<Person[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
    }, [refreshData]);

    useEffect(() => {
        if (!user) return;
        void fetch(`/api/users/${encodeURIComponent(user)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ online: true }),
        }).catch((err) => console.error("Failed to mark user online:", err));
    }, [user]);

    const signOut = useCallback(async () => {
        if (user) {
            await fetch(`/api/users/${encodeURIComponent(user)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ online: false }),
            }).catch(() => undefined);
        }
        await authClient.signOut();
    }, [user]);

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
        const response = await fetch("/api/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            throw new Error(await readError(response, "Failed to send message."));
        }
        const created = (await response.json()) as Message;
        setMessages((previous) =>
            previous.some((m) => m.id === created.id)
                ? previous.map((m) => (m.id === created.id ? created : m))
                : [...previous, created],
        );
        return created;
    }, []);

    const markRead = useCallback(async (viewerId: string, messageIds: string[]): Promise<void> => {
        if (messageIds.length === 0) return;
        await fetch("/api/messages/read", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ viewerId, messageIds }),
        });
    }, []);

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
