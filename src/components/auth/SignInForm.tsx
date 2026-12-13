"use client";

import type { FormEvent } from "react";
import Brand from "@/components/ui/Brand";
import Icon from "@/components/ui/Icon";
import { button, field, primary } from "@/styles/ui-classes";

export default function SignInForm({ email, onEmail, visible, onVisible, onSubmit, onExplore, onHelp }: { email: string; onEmail: (value: string) => void; visible: boolean; onVisible: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onExplore: () => void; onHelp: (message: string) => void }) {
  return <section className="flex min-w-0 flex-col px-6 pb-5 pt-7 sm:px-11 lg:px-[7.05vw] lg:pb-7 lg:pt-9">
    <header><Brand/></header>
    <div className="mx-auto flex w-full max-w-[410px] flex-1 flex-col justify-center py-12 sm:py-14">
      <h1 className="text-[clamp(2.6rem,4vw,4rem)] leading-[1.02] font-bold tracking-[-.072em]">Welcome back<span className="text-violet">.</span></h1>
      <form onSubmit={onSubmit} className="mt-8">
        <label htmlFor="email" className="mb-2 block text-sm font-bold">Work email</label>
        <div className="relative"><span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="mail" size={18}/></span><input id="email" type="email" autoComplete="username" required placeholder="you@organisation.com" className={`${field} !pl-11`} value={email} onChange={e => onEmail(e.target.value)}/></div>
        <div className="mt-3 flex items-center justify-between gap-2"><label htmlFor="password" className="text-sm font-bold">Password</label><button type="button" className="min-h-11 cursor-pointer text-sm font-bold underline decoration-violet underline-offset-4" onClick={() => onHelp("Forgot password?")}>Forgot password?</button></div>
        <div className="relative"><span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="lock" size={18}/></span><input id="password" type={visible ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" className={`${field} !pr-12 !pl-11`}/><button type="button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-xl text-muted" onClick={onVisible}><Icon name={visible ? "eyeOff" : "eye"} size={18}/></button></div>
        <button type="submit" className={`${primary} mt-6 min-h-[50px] w-full`}>Sign in</button>
      </form>
      <div className="my-4 flex items-center gap-3 text-sm text-muted"><span className="h-px flex-1 bg-line"/> or <span className="h-px flex-1 bg-line"/></div>
      <button className={`${button} min-h-[50px] w-full border border-violet bg-cream text-ink hover:bg-lilac`} onClick={onExplore}>Explore demo workspace</button>
    </div>
    <footer className="flex justify-end text-sm"><button onClick={() => onHelp("Need help?")} className="min-h-11 cursor-pointer font-bold text-ink underline decoration-violet underline-offset-4">Need help?</button></footer>
  </section>;
}
