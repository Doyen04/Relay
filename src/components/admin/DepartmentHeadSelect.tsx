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
            placeholder="Choose a head"
            options={members.map((p) => ({ value: p.id, label: p.name }))}
            className="max-w-sm"
        />
    );
}
