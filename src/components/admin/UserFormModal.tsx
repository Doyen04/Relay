"use client";

import { useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import type { Department, Person, Role } from "@/models/types";

const roleOptions: Role[] = ["Member", "Department head", "Top head"];

const inputClass =
    "h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-plum placeholder:text-placeholder transition-colors hover:border-lilac-line focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15";

const labelClass = "block text-[13px] font-medium text-plum";

export type UserDraft = {
    name: string;
    email: string;
    title: string;
    department: string;
    role: Role;
    isAdmin: boolean;
    notifications: boolean;
};

type Props = {
    mode: "create" | "edit";
    departments: Department[];
    initial?: Person;
    existingEmails: string[];
    isSelf?: boolean;
    onSave: (draft: UserDraft) => void;
    onClose: () => void;
};

export default function UserFormModal({
    mode,
    departments,
    initial,
    existingEmails,
    isSelf,
    onSave,
    onClose,
}: Props) {
    const [draft, setDraft] = useState<UserDraft>(() => ({
        name: initial?.name ?? "",
        email: initial?.email ?? "",
        title: initial?.title ?? "",
        department:
            initial?.department ??
            departments.find((department) => department.name === "Operations")?.name ??
            departments.find((department) => department.parent)?.name ??
            "",
        role: initial?.role ?? "Member",
        isAdmin: initial?.isAdmin ?? false,
        notifications: initial?.notifications ?? true,
    }));
    const [error, setError] = useState("");

    function update(patch: Partial<UserDraft>) {
        setError("");
        setDraft((previous) => ({ ...previous, ...patch }));
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = draft.name.trim();
        const email = draft.email.trim().toLowerCase();
        if (!name) {
            setError("Enter a full name.");
            return;
        }
        if (!email) {
            setError("Enter a work email.");
            return;
        }
        if (!draft.department) {
            setError("Select a department.");
            return;
        }

        const taken = existingEmails
            .filter((e) => e.toLowerCase() !== initial?.email?.toLowerCase())
            .some((e) => e.toLowerCase() === email);
        if (taken) {
            setError("Another user already uses this email.");
            return;
        }

        onSave({ ...draft, name, email, title: draft.title.trim() });
    }

    return (
        <Modal
            variant="admin"
            title={mode === "create" ? "Add member" : "Edit member"}
            close={onClose}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label htmlFor="user-name" className={labelClass}>
                            Full name
                        </label>
                        <input
                            id="user-name"
                            type="text"
                            required
                            placeholder="Jordan Lee"
                            value={draft.name}
                            onChange={(e) => update({ name: e.target.value })}
                            className={inputClass}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="user-email" className={labelClass}>
                            Work email
                        </label>
                        <input
                            id="user-email"
                            type="email"
                            required
                            placeholder="jordan@relay.demo"
                            value={draft.email}
                            onChange={(e) => update({ email: e.target.value })}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="user-title" className={labelClass}>
                        Job title
                    </label>
                    <input
                        id="user-title"
                        type="text"
                        placeholder="Operations Coordinator"
                        value={draft.title}
                        onChange={(e) => update({ title: e.target.value })}
                        className={inputClass}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label htmlFor="user-department" className={labelClass}>
                            Department
                        </label>
                        <Select
                            id="user-department"
                            required
                            value={draft.department}
                            onChangeAction={(department) => update({ department })}
                            variant="admin"
                            triggerClassName={inputClass}
                            options={departments.map((d) => ({ value: d.name, label: d.name }))}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="user-role" className={labelClass}>
                            Role
                        </label>
                        <Select
                            id="user-role"
                            required
                            disabled={isSelf}
                            value={draft.role}
                            onChangeAction={(role) => update({ role: role as Role })}
                            variant="admin"
                            triggerClassName={inputClass}
                            options={roleOptions.map((role) => ({ value: role, label: role }))}
                        />
                    </div>
                </div>

                {mode === "edit" && (
                    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-cream-light px-3.5 py-3">
                        <span>
                            <span className="block text-[13px] font-medium text-ink">
                                Admin dashboard access
                            </span>
                            <span className="mt-0.5 block text-[12px] text-muted">
                                Messaging and department role stay unchanged.
                            </span>
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-label="Admin dashboard access"
                            aria-checked={draft.isAdmin}
                            disabled={isSelf}
                            onClick={() => update({ isAdmin: !draft.isAdmin })}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${draft.isAdmin ? "bg-violet" : "bg-lilac-line"}`}
                        >
                            <span
                                className={`inline-block size-4 rounded-full bg-white transition-transform ${draft.isAdmin ? "translate-x-6" : "translate-x-1"}`}
                            />
                        </button>
                    </label>
                )}

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-cream-light px-3.5 py-3">
                    <span className="text-[13px] font-medium text-ink">Notifications enabled</span>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={draft.notifications}
                        onClick={() => update({ notifications: !draft.notifications })}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${draft.notifications ? "bg-violet" : "bg-lilac-line"}`}
                    >
                        <span
                            className={`inline-block size-4 rounded-full bg-white transition-transform ${draft.notifications ? "translate-x-6" : "translate-x-1"}`}
                        />
                    </button>
                </label>

                {error && (
                    <p
                        role="alert"
                        className="rounded-2xl border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
                    >
                        {error}
                    </p>
                )}

                <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-line bg-white px-4 text-[12px] font-medium text-plum transition-colors hover:bg-cream-light"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-violet px-4 text-[12px] font-semibold text-white transition-colors hover:bg-plum"
                    >
                        {mode === "create" ? "Add user" : "Save changes"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
