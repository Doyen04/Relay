"use client";

import {
    Suspense,
    useRef,
    useState,
    type ClipboardEvent,
    type FormEvent,
    type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    authLink,
    authMutedLink,
    authPrimary,
    authSecondary,
    authSubtitle,
    authTitle,
} from "@/components/auth/authClasses";
import AuthShell from "@/components/auth/AuthShell";
import { useAppState } from "@/components/AppStateProvider";
import { routeFor } from "@/components/routes/routeFor";

const CODE_LENGTH = 6;

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { people, enter } = useAppState();
    const email = searchParams.get("email") ?? "";
    const [digits, setDigits] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
    const [error, setError] = useState("");
    const [resent, setResent] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const account = email
        ? people.find((person) => person.email?.toLowerCase() === email.trim().toLowerCase())
        : undefined;

    function updateDigit(index: number, raw: string) {
        const value = raw.replace(/\D/g, "").slice(-1);
        setError("");
        setDigits((previous) => {
            const next = [...previous];
            next[index] = value;
            return next;
        });
        if (value && index < CODE_LENGTH - 1) inputRefs.current[index + 1]?.focus();
    }

    function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Backspace" && !digits[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    }

    function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
        event.preventDefault();
        const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
        if (!pasted) return;
        setError("");
        setDigits(Array.from({ length: CODE_LENGTH }, (_, i) => pasted[i] ?? ""));
        inputRefs.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const code = digits.join("");
        if (code.length !== CODE_LENGTH) {
            setError("Enter all 6 digits.");
            return;
        }
        setError("");
        if (account) {
            enter(account.id);
            router.replace(routeFor(account.role));
            return;
        }
        router.push("/sign-in");
    }

    return (
        <AuthShell
            footer={
                <Link href="/sign-in" className={authLink}>
                    Back to sign in
                </Link>
            }
        >
            <div>
                <h1 className={authTitle}>Verify email</h1>
                <p className={authSubtitle}>
                    {email ? (
                        <>
                            Enter the 6-digit code sent to{" "}
                            <span className="font-medium text-ink">{email}</span>.
                        </>
                    ) : (
                        "Enter the 6-digit code sent to your inbox."
                    )}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div className="grid grid-cols-6 gap-2.5">
                    {digits.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete={index === 0 ? "one-time-code" : "off"}
                            maxLength={1}
                            aria-label={`Digit ${index + 1}`}
                            value={digit}
                            onChange={(e) => updateDigit(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            onPaste={handlePaste}
                            className="h-12 w-full rounded-[10px] border border-[#d9d0e1] bg-white text-center text-[17px] font-semibold text-ink shadow-[0_1px_2px_rgba(41,24,62,0.035)] transition-colors hover:border-[#b7a9c6] focus:border-violet focus:outline-none focus:ring-3 focus:ring-violet/12"
                        />
                    ))}
                </div>

                {error && (
                    <p
                        role="alert"
                        className="rounded-[10px] border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
                    >
                        {error}
                    </p>
                )}

                <div className="space-y-2.5">
                    <button type="submit" className={authPrimary}>
                        {account ? "Verify and continue" : "Verify email"}
                    </button>
                    <button type="button" className={authSecondary} onClick={() => setResent(true)}>
                        {resent ? "Code sent again" : "Resend code"}
                    </button>
                </div>
            </form>

            {account && (
                <div className="mt-4 text-center">
                    <button
                        type="button"
                        className={`${authMutedLink} cursor-pointer underline-offset-4 hover:underline`}
                        onClick={() => {
                            enter(account.id);
                            router.replace(routeFor(account.role));
                        }}
                    >
                        Skip for now
                    </button>
                </div>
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
