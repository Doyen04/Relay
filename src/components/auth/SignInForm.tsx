"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import {
    authInput,
    authLabel,
    authLink,
    authPrimary,
    authSecondary,
    authSubtitle,
    authTitle,
} from "./authClasses";

export default function SignInForm({
    email,
    onEmail,
    visible,
    onVisible,
    onSubmit,
    onExplore,
}: {
    email: string;
    onEmail: (value: string) => void;
    visible: boolean;
    onVisible: () => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onExplore: () => void;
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
                        placeholder="alex@relay.demo"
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

                <button type="submit" className={`${authPrimary} mt-1`}>
                    Continue
                </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-[12px] font-medium text-[#7a7284]">
                <span className="h-px flex-1 bg-[#e8e1ef]" />
                <span>or</span>
                <span className="h-px flex-1 bg-[#e8e1ef]" />
            </div>

            <button type="button" className={authSecondary} onClick={onExplore}>
                Explore demo workspace
            </button>
        </>
    );
}
