"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { Message, Person } from "@/models/types";
import { isAppleMobile } from "@/lib/browser";
import { subscribeToWebPush } from "@/lib/push-client";
import NotificationPromptDialog from "./NotificationPromptDialog";
import ChatView from "@/components/chat/ChatView";
import ToastRegion from "../ui/ToastRegion";
import WorkspaceNavRail from "./WorkspaceNavRail";

type Props = {
    person: Person;
    people: Person[];
    setPeople: Dispatch<SetStateAction<Person[]>>;
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    onSettings: () => void;
    onOpenWorkspace: () => void;
    onOpenAdmin: () => void;
    signOut: () => void;
};
const NOTICE_KEY = "relay-notification-prompt";

export default function WorkspaceShell({
    person,
    people,
    setPeople,
    messages,
    setMessages,
    onSettings,
    onOpenWorkspace,
    onOpenAdmin,
    signOut,
}: Props) {
    const [toast, setToast] = useState("");
    const [askNotify, setAskNotify] = useState(() =>
        typeof window === "undefined" ? true : !sessionStorage.getItem(NOTICE_KEY),
    );
    const unread = messages.filter((m) => m.to.some((r) => r.id === person.id && !r.read)).length;
    const appleMobile = isAppleMobile();

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => setToast(""), 4000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    function closeNotify() {
        sessionStorage.setItem(NOTICE_KEY, "seen");
        setAskNotify(false);
    }

    async function enableNotifications() {
        closeNotify();
        try {
            const outcome = await subscribeToWebPush();
            if (outcome.status === "unsupported") {
                setToast(
                    "Push notifications aren’t supported here. On iPhone or iPad, add Relay to your Home Screen first.",
                );
                return;
            }
            if (outcome.status === "denied") {
                setPeople((previous) =>
                    previous.map((p) => (p.id === person.id ? { ...p, notifications: false } : p)),
                );
                setToast("Notifications are off. You can change this in your browser settings.");
                return;
            }
            setPeople((previous) =>
                previous.map((p) => (p.id === person.id ? { ...p, notifications: true } : p)),
            );
            if (outcome.status === "unconfigured") {
                setToast(
                    "Notifications allowed. Add VAPID keys to enable background push delivery.",
                );
            } else {
                setToast("Push notifications are enabled.");
            }
        } catch (err) {
            setToast(err instanceof Error ? err.message : "Could not enable push notifications.");
        }
    }

    return (
        <div className="flex h-dvh flex-col overflow-hidden bg-white text-ink md:flex-row">
            <WorkspaceNavRail
                person={person}
                isAdmin={person.isAdmin}
                unread={unread}
                onOpenWorkspace={onOpenWorkspace}
                onOpenAdmin={onOpenAdmin}
                onNotify={() => setAskNotify(true)}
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
                />
            </main>

            <ToastRegion toast={toast} />

            {askNotify && (
                <NotificationPromptDialog
                    appleMobile={appleMobile}
                    onAllow={enableNotifications}
                    onClose={closeNotify}
                />
            )}
        </div>
    );
}
