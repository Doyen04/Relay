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

  return <AuthShell footer={<Link href="/sign-in" className="inline-flex min-h-10 items-center font-bold text-ink underline decoration-violet underline-offset-4">Back to sign in</Link>}>
    {!sent ? <>
      <h1 className="text-[clamp(2.1rem,3.4vw,3rem)] leading-[1.02] font-bold tracking-[-.07em]">Forgot password<span className="text-violet">?</span></h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-bold">Work email</label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="mail" size={18}/></span>
            <input id="email" type="email" autoComplete="email" required placeholder="you@organisation.com" className={`${field} !pl-11`} value={email} onChange={e => setEmail(e.target.value)}/>
          </div>
        </div>
        <button type="submit" className={`${primary} min-h-12 w-full`}>Send reset link</button>
      </form>
    </> : <div className="space-y-5">
      <div className="grid size-12 place-items-center rounded-2xl bg-lilac text-violet"><Icon name="mail" size={24}/></div>
      <div className="space-y-1.5">
        <h1 className="text-[clamp(2rem,3.2vw,2.8rem)] leading-[1.05] font-bold tracking-[-.07em]">Check your inbox<span className="text-violet">.</span></h1>
        <p className="text-sm leading-6 text-muted">Sent to <strong className="text-ink">{email.trim()}</strong>.</p>
      </div>
      <div className="space-y-2.5">
        <Link href={`/reset-password?email=${encodeURIComponent(email.trim())}`} className={`${primary} min-h-12 w-full`}>Reset password</Link>
        <button type="button" className={`${secondary} min-h-12 w-full`} onClick={() => setResent(true)}>{resent ? "Link resent" : "Resend link"}</button>
      </div>
    </div>}
  </AuthShell>;
}
