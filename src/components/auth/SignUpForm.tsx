"use client";

import type { FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import Select from "@/components/ui/Select";
import { departments } from "@/models/organization";
import { field, primary } from "@/styles/ui-classes";

export type SignUpValues = {
  name: string;
  email: string;
  department: string;
  password: string;
};

export default function SignUpForm({ values, onChange, visible, onVisible, error, onSubmit }: { values: SignUpValues; onChange: (patch: Partial<SignUpValues>) => void; visible: boolean; onVisible: () => void; error: string; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const strength = values.password.length >= 12 ? 3 : values.password.length >= 8 ? 2 : values.password.length > 0 ? 1 : 0;
  const strengthLabels = ["", "Weak", "Fair", "Strong"];
  const strengthColors = ["", "bg-danger", "bg-plum", "bg-violet"];

  return <>
    <h1 className="text-[clamp(2.1rem,3.4vw,3rem)] leading-[1.02] font-bold tracking-[-.07em]">Create account<span className="text-violet">.</span></h1>
    <form onSubmit={onSubmit} className="mt-5 space-y-3">
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-bold">Full name</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="user" size={18}/></span>
          <input id="name" type="text" autoComplete="name" required placeholder="Alex Morgan" className={`${field} !pl-11`} value={values.name} onChange={e => onChange({ name: e.target.value })}/>
        </div>
      </div>

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">Work email</label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="mail" size={18}/></span>
          <input id="email" type="email" autoComplete="email" required placeholder="you@organisation.com" className={`${field} !pl-11`} value={values.email} onChange={e => onChange({ email: e.target.value })}/>
        </div>
      </div>

      <div>
        <label htmlFor="department" className="mb-1.5 block text-sm font-bold">Department</label>
        <Select
          id="department"
          icon="org"
          required
          placeholder="Select department"
          value={values.department}
          onChange={department => onChange({ department })}
          options={departments.map(department => ({ value: department.name, label: department.name }))}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="password" className="text-sm font-bold">Password</label>
          {strength > 0 && <span className="text-xs font-semibold text-muted">{strengthLabels[strength]}</span>}
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="lock" size={18}/></span>
          <input id="password" type={visible ? "text" : "password"} autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className={`${field} !pr-12 !pl-11`} value={values.password} onChange={e => onChange({ password: e.target.value })}/>
          <button type="button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-xl text-muted" onClick={onVisible}><Icon name={visible ? "eyeOff" : "eye"} size={18}/></button>
        </div>
        {strength > 0 && <div className="mt-1.5 flex gap-1">{[0, 1, 2].map(index => <span key={index} className={`h-1 flex-1 rounded-full ${index < strength ? strengthColors[strength] : "bg-line"}`}/>)}</div>}
      </div>

      {error && <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2 text-sm font-semibold text-danger">{error}</p>}

      <button type="submit" className={`${primary} mt-2 min-h-12 w-full`}>Create account</button>
    </form>
  </>;
}
