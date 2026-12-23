"use client";

import type { Department, Person } from "@/models/types";
import { isHead } from "@/models/organization";
import DepartmentTreeItem from "./DepartmentTreeItem";

type Props = {
    tree: (Department & { depth: number })[];
    people: Person[];
    selected: string;
    onSelect: (name: string) => void;
};

export default function DepartmentTree({ tree, people, selected, onSelect }: Props) {
    return (
        <ul className="mt-4 min-h-0 flex-1 overflow-y-auto px-3 pb-2">
            {tree.map((d) => {
                const deptHead = people.find((p) => p.department === d.name && isHead(p));
                const count = people.filter(
                    (p) => p.department === d.name && p.role !== "Administrator",
                ).length;
                return (
                    <DepartmentTreeItem
                        key={d.name}
                        item={d}
                        head={deptHead}
                        count={count}
                        active={d.name === selected}
                        onSelect={() => onSelect(d.name)}
                    />
                );
            })}
        </ul>
    );
}
