"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { Message, Person } from "@/models/types";
import { isAppleMobile } from "@/lib/browser";
import NotificationPromptDialog from "./NotificationPromptDialog";
import PreviewAsDialog from "./PreviewAsDialog";
import RoleView from "./RoleView";
import ToastRegion from "./ToastRegion";
import WorkspaceNavRail from "./WorkspaceNavRail";

type Props = {
    view: "chat" | "admin";
    person: Person;
    people: Person[];
    setPeople: Dispatch<SetStateAction<Person[]>>;
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    switchUser: (id: string) => void;
    onSettings: () => void;
    signOut: () => void;
};
const NOTICE_KEY = "relay-notification-prompt";

export default function WorkspaceShell({
    view,
    person,
    people,
    setPeople,
    messages,
    setMessages,
    switchUser,
    onSettings,
    signOut,
}: Props) {
    const isAdmin = person.role === "Administrator";
    const [toast, setToast] = useState("");
    const [askNotify, setAskNotify] = useState(
        () =>
            !isAdmin &&
            (typeof window === "undefined" ? true : !sessionStorage.getItem(NOTICE_KEY)),
    );
    const [switching, setSwitching] = useState(false);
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
        if (!("Notification" in window))
            return setToast(
                "Notifications aren’t available here. On iPhone or iPad, add Relay to your Home Screen first.",
            );
        try {
            const result = await Notification.requestPermission();
            setPeople((previous) =>
                previous.map((p) =>
                    p.id === person.id ? { ...p, notifications: result === "granted" } : p,
                ),
            );
            setToast(
                result === "granted"
                    ? "Notifications are on. This preview doesn’t send push notifications."
                    : "Notifications are off. You can change this in your browser settings.",
            );
        } catch {
            setToast("This preview can’t request browser notifications.");
        }
    }

    return (
        <div className="flex h-dvh overflow-hidden bg-white text-ink">
            <WorkspaceNavRail
                person={person}
                isAdmin={isAdmin}
                unread={unread}
                onNotify={() => setAskNotify(true)}
                onSettings={onSettings}
                onSignOut={signOut}
            />

            <RoleView
                view={view}
                person={person}
                people={people}
                setPeople={setPeople}
                messages={messages}
                setMessages={setMessages}
                notify={setToast}
                onSwitch={() => setSwitching(true)}
            />

            <ToastRegion toast={toast} />

            {askNotify && (
                <NotificationPromptDialog
                    appleMobile={appleMobile}
                    onAllow={enableNotifications}
                    onClose={closeNotify}
                />
            )}

            {switching && (
                <PreviewAsDialog
                    people={people}
                    person={person}
                    onPick={(id) => {
                        setSwitching(false);
                        switchUser(id);
                    }}
                    onClose={() => setSwitching(false)}
                />
            )}
        </div>
    );
}
