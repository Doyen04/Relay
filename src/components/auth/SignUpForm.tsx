"use client";

import type { FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import Select from "@/components/ui/Select";
import type { Department } from "@/models/types";
import { authInput, authLabel, authPrimary, authSubtitle, authTitle } from "./authClasses";

export type SignUpValues = {
    name: string;
    email: string;
    department: string;
    password: string;
};

export default function SignUpForm({
    departments,
    departmentsLoading,
    values,
    onChange,
    visible,
    onVisible,
    error,
    submitting,
    onSubmit,
}: {
    departments: Department[];
    departmentsLoading: boolean;
    values: SignUpValues;
    onChange: (patch: Partial<SignUpValues>) => void;
    visible: boolean;
    onVisible: () => void;
    error: string;
    submitting?: boolean;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
    const strength =
        values.password.length >= 12
            ? 3
            : values.password.length >= 8
              ? 2
              : values.password.length > 0
                ? 1
                : 0;
    const strengthLabels = ["", "Weak", "Fair", "Strong"];
    const strengthColors = ["", "bg-danger", "bg-[#9d7bb8]", "bg-violet"];

    return (
        <>
            <div>
                <h1 className={authTitle}>Create account</h1>
                <p className={authSubtitle}>Join your team’s workspace on Relay.</p>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-3.5">
                <div className="space-y-1.5">
                    <label htmlFor="name" className={authLabel}>
                        Full name
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        placeholder="Alex Morgan"
                        className={authInput}
                        value={values.name}
                        onChange={(e) => onChange({ name: e.target.value })}
                    />
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="email" className={authLabel}>
                        Work email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="alex@relay.demo"
                        className={authInput}
                        value={values.email}
                        onChange={(e) => onChange({ email: e.target.value })}
                    />
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="department" className={authLabel}>
                        Department
                    </label>
                    <Select
                        id="department"
                        required
                        loading={departmentsLoading}
                        loadingLabel="Loading departments…"
                        emptyLabel="No departments available"
                        placeholder="Select department"
                        triggerClassName={authInput}
                        value={values.department}
                        onChangeAction={(department) => onChange({ department })}
                        options={departments.map((department) => ({
                            value: department.name,
                            label: department.name,
                        }))}
                    />
                </div>

                <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                        <label htmlFor="password" className={authLabel}>
                            Password
                        </label>
                        {strength > 0 && (
                            <span className="text-[12px] font-medium text-[#655d6e]">
                                {strengthLabels[strength]}
                            </span>
                        )}
                    </div>
                    <div className="relative">
                        <input
                            id="password"
                            name="password"
                            type={visible ? "text" : "password"}
                            autoComplete="new-password"
                            required
                            minLength={8}
                            placeholder="Minimum 8 characters"
                            className={`${authInput} pr-10`}
                            value={values.password}
                            onChange={(e) => onChange({ password: e.target.value })}
                        />
                        <button
                            type="button"
                            aria-label={visible ? "Hide password" : "Show password"}
                            aria-pressed={visible}
                            className="absolute inset-y-0 right-0 grid w-10 cursor-pointer place-items-center rounded-r-[10px] text-[#7a7284] transition-colors hover:text-ink"
                            onClick={onVisible}
                        >
                            <Icon name={visible ? "eyeOff" : "eye"} size={17} />
                        </button>
                    </div>
                    {strength > 0 && (
                        <div className="flex gap-1 pt-0.5">
                            {[0, 1, 2].map((index) => (
                                <span
                                    key={index}
                                    className={`h-[3px] flex-1 rounded-full transition-colors ${index < strength ? strengthColors[strength] : "bg-[#ebe5f1]"}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {error && (
                    <p
                        role="alert"
                        className="rounded-[10px] border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
                    >
                        {error}
                    </p>
                )}

                <button type="submit" disabled={submitting} className={`${authPrimary} mt-1`}>
                    {submitting ? "Creating account…" : "Create account"}
                </button>
            </form>
        </>
    );
}
