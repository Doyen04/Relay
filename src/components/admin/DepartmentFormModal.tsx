"use client";

import { useState, type FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import type { Department } from "@/models/types";

type Props = {
    departments: Department[];
    onSaveAction: (input: { name: string; parent?: string }) => Promise<void>;
    onCloseAction: () => void;
};

const inputClass =
    "h-10 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink placeholder:text-placeholder transition-colors hover:border-lilac-line focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15";

export default function DepartmentFormModal({ departments, onSaveAction, onCloseAction }: Props) {
    const [name, setName] = useState("");
    const [parent, setParent] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const parentOptions = [
        { value: "", label: "Top-level department" },
        ...departments.map((department) => ({
            value: department.name,
            label: department.name,
        })),
    ];

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const cleanName = name.trim();
        if (!cleanName) {
            setError("Enter a department name.");
            return;
        }
        if (
            departments.some(
                (department) => department.name.toLowerCase() === cleanName.toLowerCase(),
            )
        ) {
            setError("A department with this name already exists.");
            return;
        }

        setSaving(true);
        setError("");
        try {
            await onSaveAction({ name: cleanName, parent: parent || undefined });
        } catch (saveError) {
            setError(
                saveError instanceof Error ? saveError.message : "Could not create department.",
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal variant="admin" title="Create department" close={onCloseAction}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label
                        htmlFor="department-name"
                        className="block text-[13px] font-medium text-ink"
                    >
                        Department name
                    </label>
                    <input
                        id="department-name"
                        type="text"
                        required
                        maxLength={120}
                        autoFocus
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="e.g. Community Outreach"
                        className={inputClass}
                    />
                </div>
                <div className="space-y-1.5">
                    <label
                        htmlFor="department-parent"
                        className="block text-[13px] font-medium text-ink"
                    >
                        Reports to
                    </label>
                    <Select
                        id="department-parent"
                        value={parent}
                        onChangeAction={setParent}
                        options={parentOptions}
                        variant="admin"
                        triggerClassName={inputClass}
                    />
                </div>
                {error && (
                    <p
                        role="alert"
                        className="rounded-2xl border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
                    >
                        {error}
                    </p>
                )}
                <div className="flex justify-end gap-2 border-t border-line pt-4">
                    <button
                        type="button"
                        onClick={onCloseAction}
                        disabled={saving}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-line bg-white px-4 text-[12px] font-semibold text-plum transition-colors hover:bg-cream-light disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-violet px-4 text-[12px] font-semibold text-white transition-colors hover:bg-plum disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Icon name="plus" size={15} />
                        {saving ? "Creating…" : "Create department"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
