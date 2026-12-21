"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Brand from "@/components/ui/Brand";
import Modal from "@/components/ui/Modal";
import { primary } from "@/styles/ui-classes";
import SignInArtwork from "./SignInArtwork";

export default function AuthShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const [helpOpen, setHelpOpen] = useState(false);

  return <main className="grid h-dvh overflow-hidden bg-white lg:grid-cols-[1.08fr_0.92fr]">
    <section className="flex h-dvh min-w-0 flex-col px-6 py-4 sm:px-10 lg:px-[6vw] lg:py-5">
      <header className="shrink-0"><Link href="/sign-in" aria-label="Relay home" className="inline-flex"><Brand/></Link></header>
      <div className="mx-auto flex w-full max-w-[396px] flex-1 flex-col justify-center py-2">
        {children}
      </div>
      <footer className="flex shrink-0 items-center justify-between gap-4 text-sm">
        <div>{footer}</div>
        <button type="button" onClick={() => setHelpOpen(true)} className="min-h-10 cursor-pointer font-bold text-ink underline decoration-violet underline-offset-4">Need help?</button>
      </footer>
    </section>
    <aside className="hidden h-[calc(100dvh-2rem)] min-w-0 items-center justify-center rounded-3xl bg-violet p-8 lg:my-4 lg:mr-4 lg:flex">
      <SignInArtwork/>
    </aside>
    {helpOpen && <Modal title="Need help?" close={() => setHelpOpen(false)}>
      <p className="leading-7 text-muted">This is a preview and doesn’t use real credentials or send emails. Choose <strong>Explore demo workspace</strong> on the sign-in screen to try Relay. In a live workspace, contact your organisation’s administrator for access.</p>
      <button type="button" className={`${primary} mt-5`} onClick={() => setHelpOpen(false)}>Got it</button>
    </Modal>}
  </main>;
}
