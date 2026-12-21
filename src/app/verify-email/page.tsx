"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import { useAppState } from "@/components/AppStateProvider";
import { routeFor } from "@/components/routes/routeFor";
import Icon from "@/components/ui/Icon";
import { field, primary, secondary } from "@/styles/ui-classes";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { people, enter } = useAppState();
  const email = searchParams.get("email") ?? "";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);

  const account = email ? people.find(person => person.email?.toLowerCase() === email.trim().toLowerCase()) : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = code.replace(/\D/g, "");
    if (cleaned.length !== 6) { setError("Enter the 6-digit code."); return; }
    setError("");
    if (account) {
      enter(account.id);
      router.replace(routeFor(account.role));
      return;
    }
    router.push("/sign-in");
  }

  return <AuthShell footer={<Link href="/sign-in" className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-violet underline-offset-4">Back to sign in</Link>}>
    <div className="space-y-6">
      <div className="grid size-14 place-items-center rounded-2xl bg-lilac text-violet"><Icon name="shield" size={26}/></div>
      <div className="space-y-2">
        <h1 className="text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.05] font-bold tracking-[-.072em]">Verify email<span className="text-violet">.</span></h1>
        {email && <p className="text-sm leading-6 text-muted">Sent to <strong className="text-ink">{email}</strong>.</p>}
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="code" className="mb-2 block text-sm font-bold">Verification code</label>
          <input id="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" className={`${field} text-center text-lg font-bold tracking-[0.4em]`} value={code} onChange={e => { setError(""); setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); }}/>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger">{error}</p>}
        <button type="submit" className={`${primary} min-h-[50px] w-full`}>{account ? "Verify & continue" : "Verify email"}</button>
      </form>
      <div className="space-y-2">
        <button type="button" className={`${secondary} min-h-[50px] w-full`} onClick={() => setResent(true)}>{resent ? "Code resent" : "Resend code"}</button>
        {account && <button type="button" className="min-h-11 w-full cursor-pointer text-sm font-bold text-ink underline decoration-violet underline-offset-4" onClick={() => { enter(account.id); router.replace(routeFor(account.role)); }}>Skip for now</button>}
      </div>
    </div>
  </AuthShell>;
}

export default function Page() {
  return <Suspense fallback={null}><VerifyEmailContent/></Suspense>;
}
