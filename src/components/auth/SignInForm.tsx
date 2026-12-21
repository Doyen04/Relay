"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { button, field, primary } from "@/styles/ui-classes";

export default function SignInForm({ email, onEmail, visible, onVisible, onSubmit, onExplore }: { email: string; onEmail: (value: string) => void; visible: boolean; onVisible: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onExplore: () => void }) {
  return <>
    <h1 className="text-[clamp(2.1rem,3.4vw,3.1rem)] leading-[1.02] font-bold tracking-[-.07em]">Welcome back<span className="text-violet">.</span></h1>
    <form onSubmit={onSubmit} className="mt-6 space-y-3.5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">Work email</label>
        <div className="relative"><span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="mail" size={18}/></span><input id="email" type="email" autoComplete="username" required placeholder="you@organisation.com" className={`${field} !pl-11`} value={email} onChange={e => onEmail(e.target.value)}/></div>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2"><label htmlFor="password" className="text-sm font-bold">Password</label><Link href="/forgot-password" className="text-sm font-bold underline decoration-violet underline-offset-4">Forgot password?</Link></div>
        <div className="relative"><span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="lock" size={18}/></span><input id="password" type={visible ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" className={`${field} !pr-12 !pl-11`}/><button type="button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-xl text-muted" onClick={onVisible}><Icon name={visible ? "eyeOff" : "eye"} size={18}/></button></div>
      </div>
      <button type="submit" className={`${primary} mt-2 min-h-12 w-full`}>Sign in</button>
    </form>
    <div className="my-3.5 flex items-center gap-3 text-sm text-muted"><span className="h-px flex-1 bg-line"/> or <span className="h-px flex-1 bg-line"/></div>
    <button type="button" className={`${button} min-h-12 w-full border border-violet bg-cream text-ink hover:bg-lilac`} onClick={onExplore}>Explore demo workspace</button>
  </>;
}
