"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAppState } from "@/components/AppStateProvider";
import { authLink } from "./authClasses";
import AuthShell from "./AuthShell";
import SignInForm from "./SignInForm";

export default function SignInPage({ enter }: { enter: (id: string) => void }) {
    const { people } = useAppState();
    const [visible, setVisible] = useState(false);
    const [email, setEmail] = useState("");

    function signIn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const normalized = email.trim().toLowerCase();
        const alias = normalized.split("@")[0];
        const match =
            people.find((person) => person.email?.toLowerCase() === normalized) ??
            people.find((person) => person.id === alias);
        enter(match?.id ?? "alex");
    }

    return (
        <AuthShell
            footer={
                <>
                    New to Relay?{" "}
                    <Link href="/sign-up" className={authLink}>
                        Create account
                    </Link>
                </>
            }
        >
            <SignInForm
                email={email}
                onEmail={setEmail}
                visible={visible}
                onVisible={() => setVisible(!visible)}
                onSubmit={signIn}
                onExplore={() => enter("alex")}
            />
        </AuthShell>
    );
}
