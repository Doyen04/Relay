"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAppState } from "@/components/AppStateProvider";
import AuthShell from "./AuthShell";
import SignInForm from "./SignInForm";

export default function SignInPage({ enter }: { enter: (id: string) => void }) {
  const { people } = useAppState();
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    const alias = normalized.split("@")[0];
    const match = people.find(person => person.email?.toLowerCase() === normalized) ?? people.find(person => person.id === alias);
    enter(match?.id ?? "alex");
  }

  return <AuthShell footer={<Link href="/sign-up" className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-violet underline-offset-4">Create account</Link>}>
    <SignInForm email={email} onEmail={setEmail} visible={visible} onVisible={() => setVisible(!visible)} onSubmit={signIn} onExplore={() => enter("alex")}/>
  </AuthShell>;
}
