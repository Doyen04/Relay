"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Brand from "@/components/ui/Brand";
import Modal from "@/components/ui/Modal";
import { primary } from "@/styles/ui-classes";
import SignInArtwork from "./SignInArtwork";

export default function AuthShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const [helpOpen, setHelpOpen] = useState(false);

  return <main className="grid min-h-dvh bg-white lg:grid-cols-[1fr_1.06fr]">
    <section className="flex min-w-0 flex-col px-6 pb-5 pt-7 sm:px-11 lg:px-[7.05vw] lg:pb-7 lg:pt-9">
      <header><Link href="/sign-in" aria-label="Relay home" className="inline-flex"><Brand/></Link></header>
      <div className="mx-auto flex w-full max-w-[410px] flex-1 flex-col justify-center py-10 sm:py-12">
        {children}
      </div>
      <footer className="flex items-center justify-between gap-4 text-sm">
        <div>{footer}</div>
        <button type="button" onClick={() => setHelpOpen(true)} className="min-h-11 cursor-pointer font-bold text-ink underline decoration-violet underline-offset-4">Need help?</button>
      </footer>
    </section>
    <aside className="mx-3 mb-3 flex min-w-0 items-center justify-center rounded-3xl bg-violet p-5 sm:mx-6 sm:mb-6 sm:p-9 lg:my-5 lg:mr-5 lg:ml-0 lg:p-[clamp(2rem,4.8vw,5rem)]">
      <div className="w-full max-w-[570px] rounded-3xl bg-cream"><SignInArtwork/></div>
    </aside>
    {helpOpen && <Modal title="Need help?" close={() => setHelpOpen(false)}>
      <p className="leading-7 text-muted">This is a preview and doesn’t use real credentials or send emails. Choose <strong>Explore demo workspace</strong> on the sign-in screen to try Relay. In a live workspace, contact your organisation’s administrator for access.</p>
      <button type="button" className={`${primary} mt-5`} onClick={() => setHelpOpen(false)}>Got it</button>
    </Modal>}
  </main>;
}
