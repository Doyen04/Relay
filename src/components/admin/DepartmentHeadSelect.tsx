"use client";

import Select from "@/components/ui/Select";
import type { Person } from "@/models/types";

type Props = { members: Person[]; head?: Person; onAssign: (id: string) => void };

export default function DepartmentHeadSelect({ members, head, onAssign }: Props) {
    return (
        <Select
            id="department-head"
            value={head?.id ?? ""}
            onChangeAction={onAssign}
            variant="admin"
            placeholder="Choose a head"
            options={members.map((p) => ({ value: p.id, label: p.name }))}
            className="max-w-sm"
            triggerClassName="h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-plum transition-colors hover:border-lilac-line focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15"
        />
    );
}
