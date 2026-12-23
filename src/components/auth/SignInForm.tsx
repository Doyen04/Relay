"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import {
    authInput,
    authLabel,
    authLink,
    authPrimary,
    authSubtitle,
    authTitle,
} from "./authClasses";

export default function SignInForm({
    email,
    password,
    onEmail,
    onPassword,
    visible,
    onVisible,
    error,
    submitting,
    onSubmit,
}: {
    email: string;
    password: string;
    onEmail: (value: string) => void;
    onPassword: (value: string) => void;
    visible: boolean;
    onVisible: () => void;
    error: string;
    submitting: boolean;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
    return (
        <>
            <div>
                <h1 className={authTitle}>Sign in</h1>
                <p className={authSubtitle}>Enter your work email and password.</p>
            </div>

            <form onSubmit={onSubmit} className="mt-7 space-y-4">
                <div className="space-y-1.5">
                    <label htmlFor="email" className={authLabel}>
                        Work email
                    </label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="username"
                        required
                        placeholder="you@organisation.com"
                        className={authInput}
                        value={email}
                        onChange={(e) => onEmail(e.target.value)}
                    />
                </div>

                <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                        <label htmlFor="password" className={authLabel}>
                            Password
                        </label>
                        <Link href="/forgot-password" className={`text-[13px] ${authLink}`}>
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <input
                            id="password"
                            type={visible ? "text" : "password"}
                            autoComplete="current-password"
                            required
                            placeholder="Enter password"
                            className={`${authInput} pr-10`}
                            value={password}
                            onChange={(e) => onPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            aria-label={visible ? "Hide password" : "Show password"}
                            aria-pressed={visible}
                            className="absolute inset-y-0 right-0 grid w-10 cursor-pointer place-items-center rounded-r-[10px] text-[#7a7284] transition-colors hover:text-ink"
                            onClick={onVisible}
                        >
                            <Icon name={visible ? "eyeOff" : "eye"} size={17} />
                        </button>
                    </div>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="rounded-[10px] border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
                    >
                        {error}
                    </p>
                )}

                <button type="submit" disabled={submitting} className={`${authPrimary} mt-1`}>
                    {submitting ? "Signing in…" : "Continue"}
                </button>
            </form>
        </>
    );
}
