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
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema } from "@/lib/validation";

export default function Page() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [resent, setResent] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function requestReset(targetEmail: string) {
        const result = await authClient.requestPasswordReset({
            email: targetEmail,
            redirectTo: `${window.location.origin}/reset-password`,
        });
        if (result.error) {
            throw new Error(result.error.message ?? "Could not send reset link.");
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        const parsed = forgotPasswordSchema.safeParse({ email: email.trim().toLowerCase() });
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Enter a valid work email.");
            return;
        }

        setSubmitting(true);
        try {
            await requestReset(parsed.data.email);
            setSent(true);
            setResent(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not send reset link.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleResend() {
        setError("");
        setSubmitting(true);
        try {
            await requestReset(email.trim().toLowerCase());
            setResent(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not resend link.");
        } finally {
            setSubmitting(false);
        }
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
                                placeholder="you@organisation.com"
                                className={authInput}
                                value={email}
                                onChange={(e) => {
                                    setError("");
                                    setEmail(e.target.value);
                                }}
                            />
                        </div>
                        {error && (
                            <p
                                role="alert"
                                className="rounded-[10px] border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
                            >
                                {error}
                            </p>
                        )}
                        <button type="submit" disabled={submitting} className={authPrimary}>
                            {submitting ? "Sending…" : "Send reset link"}
                        </button>
                    </form>
                </>
            ) : (
                <>
                    <div>
                        <h1 className={authTitle}>Check your email</h1>
                        <p className={authSubtitle}>
                            If an account exists for{" "}
                            <span className="font-medium text-ink">{email.trim()}</span>, a reset
                            link has been sent.
                        </p>
                    </div>
                    {error && (
                        <p
                            role="alert"
                            className="mt-4 rounded-[10px] border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
                        >
                            {error}
                        </p>
                    )}
                    <div className="mt-7 space-y-2.5">
                        <button
                            type="button"
                            disabled={submitting}
                            className={authSecondary}
                            onClick={handleResend}
                        >
                            {resent ? "Link sent again" : "Resend link"}
                        </button>
                    </div>
                </>
            )}
        </AuthShell>
    );
}
