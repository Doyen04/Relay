"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import { routeFor } from "@/components/routes/routeFor";
import WorkspaceShell from "@/components/workspace/WorkspaceShell";

export default function Page() {
    const router = useRouter();
    const { people, setPeople, messages, setMessages, user, enter, signOut } = useAppState();
    const person = people.find((p) => p.id === user);

    useEffect(() => {
        if (!person) router.replace("/sign-in");
        else if (person.role !== "Administrator") router.replace("/workspace");
    }, [person, router]);

    if (!person || person.role !== "Administrator") return null;

    function switchUser(id: string) {
        enter(id);
        const next = people.find((p) => p.id === id);
        if (next) router.push(routeFor(next.role));
    }

    function exit() {
        signOut();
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
            switchUser={switchUser}
            onSettings={() => router.push("/settings")}
            signOut={exit}
        />
    );
}
