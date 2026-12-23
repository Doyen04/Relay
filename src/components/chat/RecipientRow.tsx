"use client";

import type { Person } from "@/models/types";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";

type Props = {
    person: Person;
    checked: boolean;
    onChange: (checked: boolean) => void;
};

export default function RecipientRow({ person, checked, onChange }: Props) {
    return (
        <label
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 transition-colors ${checked ? "bg-lilac" : "hover:bg-cream"}`}
        >
            <input
                type="checkbox"
                className="size-5 shrink-0 accent-violet"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
            />
            <Avatar person={person} size="sm" presence />
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{person.name}</span>
                <span className="block truncate text-xs text-muted">
                    {person.role} · {person.department}
                </span>
            </span>
            {!person.notifications && (
                <span title="Notifications off" className="shrink-0 text-muted">
                    <Icon name="bellOff" size={16} />
                    <span className="sr-only">Notifications off</span>
                </span>
            )}
        </label>
    );
}
