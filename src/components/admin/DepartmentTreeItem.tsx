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
                type="button"
                onClick={onSelect}
                aria-current={active ? "page" : undefined}
                style={{ paddingLeft: `${8 + item.depth * 16}px` }}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-full py-2 pr-2 text-left transition-colors ${active ? "bg-lilac text-plum" : "text-plum hover:bg-cream-light"}`}
            >
                <span
                    className={`grid size-8 shrink-0 place-items-center rounded-full ${item.depth ? "bg-cream text-muted" : "bg-plum text-white"}`}
                >
                    <Icon name={item.depth ? "users" : "org"} size={15} />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold">{item.name}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted">
                        {head ? head.name : "No head assigned"}
                    </span>
                </span>
                <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[10px] tabular-nums text-muted ring-1 ring-line">
                    {count}
                </span>
            </button>
        </li>
    );
}
