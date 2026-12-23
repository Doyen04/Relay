"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import SignUpPage from "@/components/auth/SignUpPage";
import { useAppState } from "@/components/AppStateProvider";
import { routeFor } from "@/components/routes/routeFor";

export default function Page() {
    const router = useRouter();
    const { people, user } = useAppState();
    const person = people.find((p) => p.id === user);

    useEffect(() => {
        if (person) router.replace(routeFor(person.role));
    }, [person, router]);

    return <SignUpPage />;
}
