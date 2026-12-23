"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
    authInput,
    authLabel,
    authLink,
    authPrimary,
    authSecondary,
    authSubtitle,
    authTitle,
} from "@/components/auth/authClasses";
import AuthShell from "@/components/auth/AuthShell";

export default function Page() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [resent, setResent] = useState(false);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!email.trim()) return;
        setSent(true);
        setResent(false);
    }

    return (
        <AuthShell
            footer={
                <Link href="/sign-in" className={authLink}>
                    Back to sign in
                </Link>
            }
        >
            {!sent ? (
                <>
                    <div>
                        <h1 className={authTitle}>Forgot password</h1>
                        <p className={authSubtitle}>We’ll send a reset link to your work email.</p>
                    </div>
                    <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                        <div className="space-y-1.5">
                            <label htmlFor="email" className={authLabel}>
                                Work email
                            </label>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                required
                                placeholder="alex@relay.demo"
                                className={authInput}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <button type="submit" className={authPrimary}>
                            Send reset link
                        </button>
                    </form>
                </>
            ) : (
                <>
                    <div>
                        <h1 className={authTitle}>Check your email</h1>
                        <p className={authSubtitle}>
                            Reset link sent to{" "}
                            <span className="font-medium text-ink">{email.trim()}</span>.
                        </p>
                    </div>
                    <div className="mt-7 space-y-2.5">
                        <Link
                            href={`/reset-password?email=${encodeURIComponent(email.trim())}`}
                            className={authPrimary}
                        >
                            Reset password
                        </Link>
                        <button
                            type="button"
                            className={authSecondary}
                            onClick={() => setResent(true)}
                        >
                            {resent ? "Link sent again" : "Resend link"}
                        </button>
                    </div>
                </>
            )}
        </AuthShell>
    );
}
