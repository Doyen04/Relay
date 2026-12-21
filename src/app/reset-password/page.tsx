"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import Icon from "@/components/ui/Icon";
import { field, primary } from "@/styles/ui-classes";

const strengthLabels = ["", "Weak", "Fair", "Strong"];
const strengthColors = ["", "bg-danger", "bg-plum", "bg-violet"];

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const strength = password.length >= 12 ? 3 : password.length >= 8 ? 2 : password.length > 0 ? 1 : 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) { setError("Use at least 8 characters."); return; }
    if (password !== confirm) { setError("Passwords don’t match."); return; }
    setError("");
    setDone(true);
  }

  return <AuthShell footer={<Link href="/sign-in" className="inline-flex min-h-10 items-center font-bold text-ink underline decoration-violet underline-offset-4">Back to sign in</Link>}>
    {!done ? <>
      <h1 className="text-[clamp(2.1rem,3.4vw,3rem)] leading-[1.02] font-bold tracking-[-.07em]">Reset password<span className="text-violet">.</span></h1>
      {email && <p className="mt-2 text-sm font-semibold text-muted">{email}</p>}
      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="password" className="text-sm font-bold">New password</label>
            {strength > 0 && <span className="text-xs font-semibold text-muted">{strengthLabels[strength]}</span>}
          </div>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="lock" size={18}/></span>
            <input id="password" type={visible ? "text" : "password"} autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className={`${field} !pr-12 !pl-11`} value={password} onChange={e => { setError(""); setPassword(e.target.value); }}/>
            <button type="button" aria-label={visible ? "Hide passwords" : "Show passwords"} aria-pressed={visible} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-xl text-muted" onClick={() => setVisible(!visible)}><Icon name={visible ? "eyeOff" : "eye"} size={18}/></button>
          </div>
          {strength > 0 && <div className="mt-1.5 flex gap-1">{[0, 1, 2].map(index => <span key={index} className={`h-1 flex-1 rounded-full ${index < strength ? strengthColors[strength] : "bg-line"}`}/>)}</div>}
        </div>
        <div>
          <label htmlFor="confirm" className="mb-1.5 block text-sm font-bold">Confirm password</label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="lock" size={18}/></span>
            <input id="confirm" type={visible ? "text" : "password"} autoComplete="new-password" required placeholder="Repeat password" className={`${field} !pl-11`} value={confirm} onChange={e => { setError(""); setConfirm(e.target.value); }}/>
          </div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2 text-sm font-semibold text-danger">{error}</p>}
        <button type="submit" className={`${primary} mt-2 min-h-12 w-full`}>Update password</button>
      </form>
    </> : <div className="space-y-5">
      <div className="grid size-12 place-items-center rounded-2xl bg-lilac text-violet"><Icon name="check" size={24}/></div>
      <h1 className="text-[clamp(2rem,3.2vw,2.8rem)] leading-[1.05] font-bold tracking-[-.07em]">Password updated<span className="text-violet">.</span></h1>
      <Link href="/sign-in" className={`${primary} min-h-12 w-full`}>Sign in</Link>
    </div>}
  </AuthShell>;
}

export default function Page() {
  return <Suspense fallback={null}><ResetPasswordContent/></Suspense>;
}
