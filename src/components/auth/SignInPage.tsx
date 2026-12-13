"use client";

import { useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal";
import { primary } from "@/styles/ui-classes";
import { createInitialPeople } from "@/models/seed";
import SignInArtwork from "./SignInArtwork";
import SignInForm from "./SignInForm";

export default function SignInPage({ enter }: { enter: (id: string) => void }) {
  const [visible, setVisible] = useState(false);
  const [help, setHelp] = useState("");
  const [email, setEmail] = useState("");
  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const alias = email.trim().toLowerCase().split("@")[0];
    enter(createInitialPeople().find(person => person.id === alias)?.id ?? "alex");
  }
  return <main className="grid min-h-dvh bg-white lg:grid-cols-[1fr_1.06fr]">
    <SignInForm email={email} onEmail={setEmail} visible={visible} onVisible={() => setVisible(!visible)} onSubmit={signIn} onExplore={() => enter("alex")} onHelp={setHelp}/>
    <aside className="mx-3 mb-3 flex min-w-0 items-center justify-center rounded-3xl bg-violet p-5 sm:mx-6 sm:mb-6 sm:p-9 lg:my-5 lg:mr-5 lg:ml-0 lg:p-[clamp(2rem,4.8vw,5rem)]">
      <div className="w-full max-w-[570px] rounded-3xl bg-cream"><SignInArtwork/></div>
    </aside>
    {help && <Modal title={help} close={() => setHelp("")}><p className="leading-7 text-muted">This is a preview and doesn’t use real credentials or send password reset emails. Choose <strong>Explore demo workspace</strong> to try Relay. In a live workspace, contact your organisation’s administrator for access.</p><button className={`${primary} mt-5`} onClick={() => setHelp("")}>Got it</button></Modal>}
  </main>;
}
