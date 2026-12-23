"use client";

import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import type { Person } from "@/models/types";

export default function PreviewAsDialog({
    people,
    person,
    onPick,
    onClose,
}: {
    people: Person[];
    person: Person;
    onPick: (id: string) => void;
    onClose: () => void;
}) {
    return (
        <Modal title="Preview as" close={onClose}>
            <ul className="space-y-1">
                {people.map((p) => (
                    <li key={p.id}>
                        <button
                            aria-current={p.id === person.id ? "true" : undefined}
                            onClick={() => onPick(p.id)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${p.id === person.id ? "bg-lilac" : "hover:bg-cream"}`}
                        >
                            <Avatar person={p} size="sm" presence />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-bold">{p.name}</span>
                                <span className="block truncate text-xs text-muted">
                                    {p.role} · {p.department}
                                </span>
                            </span>
                            {p.id === person.id && (
                                <span className="text-xs font-bold">Current</span>
                            )}
                        </button>
                    </li>
                ))}
            </ul>
        </Modal>
    );
}
