"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import WorkspaceShell from "@/components/workspace/WorkspaceShell";

export default function Page() {
    const router = useRouter();
    const { people, setPeople, messages, setMessages, user, sessionPending, loading, signOut } =
        useAppState();
    const person = people.find((p) => p.id === user);

    useEffect(() => {
        if (sessionPending || loading) return;
        if (!user || !person) router.replace("/sign-in");
        else if (!person.isAdmin) router.replace("/workspace");
    }, [sessionPending, loading, user, person, router]);

    if (sessionPending || loading || !person || !person.isAdmin) return null;

    async function exit() {
        await signOut();
        router.push("/sign-in");
    }

    return (
        <WorkspaceShell
            key={person.id}
            view="admin"
            person={person}
            people={people}
            setPeople={setPeople}
            messages={messages}
            setMessages={setMessages}
            onSettings={() => router.push("/settings")}
            onOpenWorkspace={() => router.push("/workspace")}
            onOpenAdmin={() => router.push("/admin")}
            signOut={exit}
        />
    );
}
