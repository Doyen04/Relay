"use client";

import type { Person } from "@/models/types";
import { field } from "@/styles/ui-classes";

type Props = { members: Person[]; head?: Person; onAssign: (id: string) => void };

export default function DepartmentHeadSelect({ members, head, onAssign }: Props) {
  return (
    <select id="department-head" value={head?.id ?? ""} onChange={(e) => onAssign(e.target.value)} className={`${field} max-w-sm`}>
      {!head && <option value="">Choose a head</option>}
      {members.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
  );
}
