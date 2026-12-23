"use client";

import type { Department, Person } from "@/models/types";
import Icon from "@/components/ui/Icon";

type Props = {
    item: Department & { depth: number };
    head?: Person;
    count: number;
    active: boolean;
    onSelect: () => void;
};

export default function DepartmentTreeItem({ item, head, count, active, onSelect }: Props) {
    return (
        <li>
            <button
                onClick={onSelect}
                aria-current={active ? "true" : undefined}
                style={{ paddingLeft: `${12 + item.depth * 22}px` }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl py-3 pr-3 text-left transition-colors ${active ? "bg-lilac" : "hover:bg-cream"}`}
            >
                <span
                    className={`grid size-11 shrink-0 place-items-center rounded-full ${item.depth ? "bg-cream text-violet" : "bg-violet text-white"}`}
                >
                    <Icon name={item.depth ? "users" : "org"} />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{item.name}</span>
                    <span className="block truncate text-sm text-muted">
                        {head ? `Head: ${head.name}` : "No head assigned"} · {count}{" "}
                        {count === 1 ? "person" : "people"}
                    </span>
                </span>
            </button>
        </li>
    );
}
