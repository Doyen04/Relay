"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import Icon from "@/components/ui/Icon";
import { field, primary, secondary } from "@/styles/ui-classes";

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

  function handleResend() {
    setResent(true);
  }

  return <AuthShell footer={<Link href="/sign-in" className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-violet underline-offset-4">Back to sign in</Link>}>
    {!sent ? <>
      <h1 className="text-[clamp(2.4rem,3.6vw,3.5rem)] leading-[1.02] font-bold tracking-[-.072em]">Forgot password<span className="text-violet">?</span></h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-bold">Work email</label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="mail" size={18}/></span>
            <input id="email" type="email" autoComplete="email" required placeholder="you@organisation.com" className={`${field} !pl-11`} value={email} onChange={e => setEmail(e.target.value)}/>
          </div>
        </div>
        <button type="submit" className={`${primary} min-h-[50px] w-full`}>Send reset link</button>
      </form>
    </> : <div className="space-y-6">
      <div className="grid size-14 place-items-center rounded-2xl bg-lilac text-violet"><Icon name="mail" size={26}/></div>
      <div className="space-y-2">
        <h1 className="text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.05] font-bold tracking-[-.072em]">Check your inbox<span className="text-violet">.</span></h1>
        <p className="text-sm leading-6 text-muted">Reset instructions sent to <strong className="text-ink">{email.trim()}</strong>.</p>
      </div>
      <div className="space-y-3">
        <Link href={`/reset-password?email=${encodeURIComponent(email.trim())}`} className={`${primary} min-h-[50px] w-full`}>Reset password</Link>
        <button type="button" className={`${secondary} min-h-[50px] w-full`} onClick={handleResend}>{resent ? "Link resent" : "Resend link"}</button>
      </div>
    </div>}
  </AuthShell>;
}
