"use client";

import type { Person } from "@/models/types";
import Icon from "@/components/ui/Icon";
import { iconButton } from "@/styles/ui-classes";
import DepartmentHeadSelect from "./DepartmentHeadSelect";
import MemberList from "./MemberList";

type Props = { department: string; parent: string; members: Person[]; head?: Person; visible: boolean; onBack: () => void; onAssign: (id: string) => void };

export default function DepartmentDetail({ department, parent, members, head, visible, onBack, onAssign }: Props) {
  return (
    <section className={`${visible ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
      <header className="flex min-h-[76px] items-center gap-3 border-b border-line px-3 sm:px-5">
        <button aria-label="Back to departments" title="Back to departments" className={`${iconButton} md:hidden`} onClick={onBack}><Icon name="back" /></button>
        <div className="min-w-0"><h2 className="truncate font-bold">{department}</h2><p className="truncate text-sm text-muted">{parent ? `Reports to ${parent}` : "Top of the organisation"}</p></div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="rounded-3xl border border-sand bg-cream p-5">
            <label htmlFor="department-head" className="mb-3 block font-bold">{department === "Executive" ? "Top head" : "Department head"}</label>
            <DepartmentHeadSelect members={members} head={head} onAssign={onAssign} />
          </div>
          <MemberList members={members} />
        </div>
      </div>
    </section>
  );
}
