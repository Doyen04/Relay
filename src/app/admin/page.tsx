"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import AdminView from "@/components/admin/AdminView";

export default function Page() {
    const router = useRouter();
    const { people, messages, user, sessionPending, loading } = useAppState();
    const person = people.find((p) => p.id === user);

    useEffect(() => {
        if (sessionPending || loading) return;
        if (!user || !person) router.replace("/sign-in");
        else if (!person.isAdmin) router.replace("/workspace");
    }, [sessionPending, loading, user, person, router]);

    if (sessionPending || loading || !person || !person.isAdmin) return null;

    return <AdminView key={person.id} person={person} people={people} messages={messages} />;
}
