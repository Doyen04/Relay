"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Brand from "@/components/ui/Brand";
import Modal from "@/components/ui/Modal";
import { primary } from "@/styles/ui-classes";
import { authMutedLink } from "./authClasses";
import SignInArtwork from "./SignInArtwork";

export default function AuthShell({
    children,
    footer,
}: {
    children: ReactNode;
    footer?: ReactNode;
}) {
    const [helpOpen, setHelpOpen] = useState(false);

    return (
        <main className="grid h-dvh overflow-hidden bg-white lg:grid-cols-[1.06fr_0.94fr]">
            <section className="flex h-dvh min-w-0 flex-col px-6 py-5 sm:px-10 lg:px-14 xl:px-20">
                <header className="shrink-0">
                    <Link href="/sign-in" aria-label="Relay home" className="inline-flex">
                        <Brand />
                    </Link>
                </header>
                <div className="mx-auto flex w-full max-w-[368px] flex-1 flex-col justify-center">
                    {children}
                </div>
                <footer className="flex shrink-0 items-center justify-between gap-4 pt-2 text-[13px]">
                    <div className="text-[#655d6e]">{footer}</div>
                    <button
                        type="button"
                        onClick={() => setHelpOpen(true)}
                        className={`${authMutedLink} cursor-pointer`}
                    >
                        Need help?
                    </button>
                </footer>
            </section>
            <aside className="hidden h-dvh min-w-0 p-4 lg:flex">
                <SignInArtwork />
            </aside>
            {helpOpen && (
                <Modal title="Need help?" close={() => setHelpOpen(false)}>
                    <p className="leading-7 text-muted">
                        This is a preview and doesn’t use real credentials or send emails. Choose{" "}
                        <strong>Explore demo workspace</strong> on the sign-in screen to try Relay.
                        In a live workspace, contact your organisation’s administrator for access.
                    </p>
                    <button
                        type="button"
                        className={`${primary} mt-5`}
                        onClick={() => setHelpOpen(false)}
                    >
                        Got it
                    </button>
                </Modal>
            )}
        </main>
    );
}
