"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import type { AvatarTone } from "@/models/types";
import AuthShell from "./AuthShell";
import SignUpForm, { type SignUpValues } from "./SignUpForm";

const tones: AvatarTone[] = ["lilac", "sand", "violet", "plum"];

export default function SignUpPage() {
  const router = useRouter();
  const { people, setPeople } = useAppState();
  const [values, setValues] = useState<SignUpValues>({ name: "", email: "", department: "", password: "", confirm: "" });
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  function update(patch: Partial<SignUpValues>) {
    setError("");
    setValues(previous => ({ ...previous, ...patch }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = values.name.trim();
    const email = values.email.trim().toLowerCase();
    if (!name) { setError("Enter your full name."); return; }
    if (!values.department) { setError("Select your department."); return; }
    if (values.password.length < 8) { setError("Use at least 8 characters."); return; }
    if (values.password !== values.confirm) { setError("Passwords don’t match."); return; }
    if (people.some(person => person.email?.toLowerCase() === email)) { setError("An account with this email already exists."); return; }

    const baseId = email.split("@")[0].replace(/[^a-z0-9]/g, "") || "member";
    let id = baseId;
    let suffix = 2;
    while (people.some(person => person.id === id)) {
      id = `${baseId}${suffix++}`;
    }

    setPeople(previous => [
      ...previous,
      {
        id,
        name,
        email,
        department: values.department,
        role: "Member",
        notifications: true,
        online: false,
        avatarColor: tones[previous.length % tones.length],
      },
    ]);

    router.push(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  return <AuthShell footer={<Link href="/sign-in" className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-violet underline-offset-4">Sign in</Link>}>
    <SignUpForm values={values} onChange={update} visible={visible} onVisible={() => setVisible(!visible)} error={error} onSubmit={handleSubmit}/>
  </AuthShell>;
}
