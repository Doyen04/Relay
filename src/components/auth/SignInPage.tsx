"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import { authClient } from "@/lib/auth-client";
import { signInSchema } from "@/lib/validation";
import { authLink } from "./authClasses";
import AuthShell from "./AuthShell";
import SignInForm from "./SignInForm";

export default function SignInPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { refreshData } = useAppState();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSignIn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const parsed = signInSchema.safeParse({ email: email.trim().toLowerCase(), password });
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Check your sign-in details.");
            return;
        }

        setSubmitting(true);
        try {
            const result = await authClient.signIn.email({
                email: parsed.data.email,
                password: parsed.data.password,
            });

            if (result.error) {
                if (result.error.code === "EMAIL_NOT_VERIFIED") {
                    router.replace(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
                    return;
                }
                setError(result.error.message ?? "Invalid email or password.");
                return;
            }

            await refreshData();
            const next = searchParams.get("next");
            if (next && next.startsWith("/") && !next.startsWith("//")) {
                router.replace(next);
                return;
            }
            const role = result.data?.user?.role;
            router.replace(role === "ADMINISTRATOR" ? "/admin" : "/workspace");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to sign in.");
        } finally {
            setSubmitting(false);
        }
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
                password={password}
                onEmail={(value) => {
                    setError("");
                    setEmail(value);
                }}
                onPassword={(value) => {
                    setError("");
                    setPassword(value);
                }}
                visible={visible}
                onVisible={() => setVisible(!visible)}
                error={error}
                submitting={submitting}
                onSubmit={handleSignIn}
            />
        </AuthShell>
    );
}
