"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { Message, Person } from "@/models/types";
import ChatView from "@/components/chat/ChatView";
import ToastRegion from "../ui/ToastRegion";
import WorkspaceNavRail from "./WorkspaceNavRail";

type Props = {
    person: Person;
    people: Person[];
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    onSettings: () => void;
    onOpenWorkspace: () => void;
    onOpenAdmin: () => void;
    signOut: () => void;
};

export default function WorkspaceShell({
    person,
    people,
    messages,
    setMessages,
    onSettings,
    onOpenWorkspace,
    onOpenAdmin,
    signOut,
}: Props) {
    const [toast, setToast] = useState("");
    const [conversationOpen, setConversationOpen] = useState(false);

    const unread = messages.filter((m) => m.to.some((r) => r.id === person.id && !r.read)).length;

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => setToast(""), 4000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    return (
        <div className="flex h-dvh flex-col overflow-hidden bg-white text-ink md:flex-row">
            <WorkspaceNavRail
                person={person}
                isAdmin={person.isAdmin}
                unread={unread}
                conversationOpen={conversationOpen}
                onOpenWorkspace={onOpenWorkspace}
                onOpenAdmin={onOpenAdmin}
                onSettings={onSettings}
                onSignOut={signOut}
            />

            <main className="order-first flex min-h-0 min-w-0 flex-1 md:order-last">
                <ChatView
                    person={person}
                    people={people}
                    messages={messages}
                    setMessages={setMessages}
                    notify={setToast}
                    onConversationOpenChange={setConversationOpen}
                />
            </main>

            <ToastRegion toast={toast} />
        </div>
    );
}
