"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    authLink,
    authPrimary,
    authSecondary,
    authSubtitle,
    authTitle,
} from "@/components/auth/authClasses";
import AuthShell from "@/components/auth/AuthShell";
import { authClient } from "@/lib/auth-client";

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const email = searchParams.get("email") ?? "";
    const token = searchParams.get("token") ?? "";
    const [status, setStatus] = useState<"idle" | "verifying" | "verified" | "error">(
        token ? "verifying" : "idle",
    );
    const [error, setError] = useState("");
    const [resent, setResent] = useState(false);
    const [resending, setResending] = useState(false);

    useEffect(() => {
        if (!token) return;
        let active = true;
        authClient
            .verifyEmail({ query: { token } })
            .then((result) => {
                if (!active) return;
                if (result.error) {
                    setError(result.error.message ?? "Verification link is invalid or expired.");
                    setStatus("error");
                } else {
                    setStatus("verified");
                }
            })
            .catch((err) => {
                if (!active) return;
                setError(err instanceof Error ? err.message : "Verification failed.");
                setStatus("error");
            });
        return () => {
            active = false;
        };
    }, [token]);

    async function handleResend() {
        if (!email) return;
        setError("");
        setResending(true);
        try {
            const result = await authClient.sendVerificationEmail({
                email,
                callbackURL: `${window.location.origin}/workspace`,
            });
            if (result.error) {
                setError(result.error.message ?? "Could not resend verification email.");
                return;
            }
            setResent(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not resend verification email.");
        } finally {
            setResending(false);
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
            {status === "verified" ? (
                <>
                    <div>
                        <h1 className={authTitle}>Email verified</h1>
                        <p className={authSubtitle}>Your account is ready to use.</p>
                    </div>
                    <Link href="/workspace" className={`${authPrimary} mt-7`}>
                        Open workspace
                    </Link>
                </>
            ) : (
                <>
                    <div>
                        <h1 className={authTitle}>
                            {status === "verifying" ? "Verifying email" : "Check your email"}
                        </h1>
                        <p className={authSubtitle}>
                            {status === "verifying" ? (
                                "Confirming your verification link."
                            ) : email ? (
                                <>
                                    Check your inbox for the verification link sent to{" "}
                                    <span className="font-medium text-ink">{email}</span>.
                                </>
                            ) : (
                                "Open the verification link sent to your work email."
                            )}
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
                        {email && (
                            <button
                                type="button"
                                disabled={resending}
                                className={authSecondary}
                                onClick={handleResend}
                            >
                                {resent
                                    ? "Verification link sent again"
                                    : resending
                                      ? "Sending…"
                                      : "Resend link"}
                            </button>
                        )}
                        <Link href="/sign-in" className={authPrimary}>
                            Continue to sign in
                        </Link>
                    </div>
                </>
            )}
        </AuthShell>
    );
}

export default function Page() {
    return (
        <Suspense fallback={null}>
            <VerifyEmailContent />
        </Suspense>
    );
}
