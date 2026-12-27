"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    authInput,
    authLabel,
    authLink,
    authPrimary,
    authSubtitle,
    authTitle,
} from "@/components/auth/authClasses";
import AuthShell from "@/components/auth/AuthShell";
import Icon from "@/components/ui/Icon";
import { authClient } from "@/lib/auth-client";
import { authErrorMessages } from "@/lib/auth-error-messages";
import { resetPasswordSchema } from "@/lib/validation";

const strengthLabels = ["", "Weak", "Fair", "Strong"];
const strengthColors = ["", "bg-danger", "bg-[#9d7bb8]", "bg-violet"];

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token") ?? "";
    const urlError = searchParams.get("error") ?? "";
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [visible, setVisible] = useState(false);
    const [error, setError] = useState(
        urlError ? "This reset link is invalid or has expired." : "",
    );
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);
    const strength =
        password.length >= 12 ? 3 : password.length >= 8 ? 2 : password.length > 0 ? 1 : 0;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const parsed = resetPasswordSchema.safeParse({
            token,
            password,
            confirmPassword: confirm,
        });
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Check your password details.");
            return;
        }

        setSubmitting(true);
        try {
            const result = await authClient.resetPassword({
                newPassword: parsed.data.password,
                token: parsed.data.token,
            });
            if (result.error) {
                setError(authErrorMessages.resetPassword);
                return;
            }
            setDone(true);
        } catch {
            setError(authErrorMessages.resetPassword);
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
            {!done ? (
                <>
                    <div>
                        <h1 className={authTitle}>Set new password</h1>
                        <p className={authSubtitle}>
                            Choose a password with at least 8 characters.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <label htmlFor="password" className={authLabel}>
                                    New password
                                </label>
                                {strength > 0 && (
                                    <span className="text-[12px] font-medium text-[#655d6e]">
                                        {strengthLabels[strength]}
                                    </span>
                                )}
                            </div>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={visible ? "text" : "password"}
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    placeholder="Minimum 8 characters"
                                    className={`${authInput} pr-10`}
                                    value={password}
                                    onChange={(e) => {
                                        setError("");
                                        setPassword(e.target.value);
                                    }}
                                />
                                <button
                                    type="button"
                                    aria-label={visible ? "Hide passwords" : "Show passwords"}
                                    aria-pressed={visible}
                                    className="absolute inset-y-0 right-0 grid w-10 cursor-pointer place-items-center rounded-r-[10px] text-[#7a7284] transition-colors hover:text-ink"
                                    onClick={() => setVisible(!visible)}
                                >
                                    <Icon name={visible ? "eyeOff" : "eye"} size={17} />
                                </button>
                            </div>
                            {strength > 0 && (
                                <div className="flex gap-1 pt-0.5">
                                    {[0, 1, 2].map((index) => (
                                        <span
                                            key={index}
                                            className={`h-[3px] flex-1 rounded-full transition-colors ${index < strength ? strengthColors[strength] : "bg-[#ebe5f1]"}`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="confirm" className={authLabel}>
                                Confirm password
                            </label>
                            <input
                                id="confirm"
                                type={visible ? "text" : "password"}
                                autoComplete="new-password"
                                required
                                placeholder="Repeat password"
                                className={authInput}
                                value={confirm}
                                onChange={(e) => {
                                    setError("");
                                    setConfirm(e.target.value);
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

                        {!token && (
                            <p className="text-[13px] text-[#655d6e]">
                                Need a link?{" "}
                                <Link href="/forgot-password" className={authLink}>
                                    Request a new reset email
                                </Link>
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || !token}
                            className={`${authPrimary} mt-1`}
                        >
                            {submitting ? "Updating…" : "Update password"}
                        </button>
                    </form>
                </>
            ) : (
                <>
                    <div>
                        <h1 className={authTitle}>Password updated</h1>
                        <p className={authSubtitle}>You can sign in with your new password.</p>
                    </div>
                    <Link href="/sign-in" className={`${authPrimary} mt-7`}>
                        Sign in
                    </Link>
                </>
            )}
        </AuthShell>
    );
}

export default function Page() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordContent />
        </Suspense>
    );
}
