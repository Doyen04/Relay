"use client";

import type { FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import { departments } from "@/models/organization";
import { field, primary } from "@/styles/ui-classes";

export type SignUpValues = {
  name: string;
  email: string;
  department: string;
  password: string;
  confirm: string;
};

export default function SignUpForm({ values, onChange, visible, onVisible, error, onSubmit }: { values: SignUpValues; onChange: (patch: Partial<SignUpValues>) => void; visible: boolean; onVisible: () => void; error: string; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const strength = values.password.length >= 12 ? 3 : values.password.length >= 8 ? 2 : values.password.length > 0 ? 1 : 0;
  const strengthLabels = ["", "Weak", "Fair", "Strong"];
  const strengthColors = ["", "bg-danger", "bg-plum", "bg-violet"];

  return <>
    <h1 className="text-[clamp(2.4rem,3.6vw,3.5rem)] leading-[1.02] font-bold tracking-[-.072em]">Create account<span className="text-violet">.</span></h1>
    <form onSubmit={onSubmit} className="mt-7 space-y-4">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-bold">Full name</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="user" size={18}/></span>
          <input id="name" type="text" autoComplete="name" required placeholder="Alex Morgan" className={`${field} !pl-11`} value={values.name} onChange={e => onChange({ name: e.target.value })}/>
        </div>
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-bold">Work email</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="mail" size={18}/></span>
          <input id="email" type="email" autoComplete="email" required placeholder="you@organisation.com" className={`${field} !pl-11`} value={values.email} onChange={e => onChange({ email: e.target.value })}/>
        </div>
      </div>

      <div>
        <label htmlFor="department" className="mb-2 block text-sm font-bold">Department</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="org" size={18}/></span>
          <select id="department" required className={`${field} cursor-pointer appearance-none !pr-11 !pl-11 ${values.department ? "text-ink" : "text-placeholder"}`} value={values.department} onChange={e => onChange({ department: e.target.value })}>
            <option value="" disabled>Select department</option>
            {departments.map(department => <option key={department.name} value={department.name}>{department.name}</option>)}
          </select>
          <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted"><Icon name="chevronDown" size={18}/></span>
        </div>
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-bold">Password</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="lock" size={18}/></span>
          <input id="password" type={visible ? "text" : "password"} autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className={`${field} !pr-12 !pl-11`} value={values.password} onChange={e => onChange({ password: e.target.value })}/>
          <button type="button" aria-label={visible ? "Hide passwords" : "Show passwords"} aria-pressed={visible} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-xl text-muted" onClick={onVisible}><Icon name={visible ? "eyeOff" : "eye"} size={18}/></button>
        </div>
        {strength > 0 && <div className="mt-2 space-y-1.5">
          <div className="flex gap-1.5">{[0, 1, 2].map(index => <span key={index} className={`h-1.5 flex-1 rounded-full ${index < strength ? strengthColors[strength] : "bg-line"}`}/>)}</div>
          <span className="text-xs font-semibold text-muted">{strengthLabels[strength]}</span>
        </div>}
      </div>

      <div>
        <label htmlFor="confirm" className="mb-2 block text-sm font-bold">Confirm password</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="lock" size={18}/></span>
          <input id="confirm" type={visible ? "text" : "password"} autoComplete="new-password" required placeholder="Repeat password" className={`${field} !pl-11`} value={values.confirm} onChange={e => onChange({ confirm: e.target.value })}/>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger">{error}</p>}

      <button type="submit" className={`${primary} mt-2 min-h-[50px] w-full`}>Create account</button>
    </form>
  </>;
}
