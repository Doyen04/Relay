"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import SignInPage from "@/components/auth/SignInPage";
import { useAppState } from "@/components/AppStateProvider";
import { routeFor } from "@/components/routes/routeFor";

export default function Page() {
    const router = useRouter();
    const { people, user } = useAppState();
    const person = people.find((p) => p.id === user);

    useEffect(() => {
        if (person) router.replace(routeFor(person.role));
    }, [person, router]);

    return (
        <Suspense fallback={null}>
            <SignInPage />
        </Suspense>
    );
}
