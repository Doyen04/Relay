"use client";

import type { Person } from "@/models/types";
import Icon from "@/components/ui/Icon";
import DepartmentHeadSelect from "./DepartmentHeadSelect";
import MemberList from "./MemberList";

type Props = {
    department: string;
    parent: string;
    members: Person[];
    head?: Person;
    visible: boolean;
    onBack: () => void;
    onAssign: (id: string) => void;
    onEditUser: (person: Person) => void;
};

export default function DepartmentDetail({
    department,
    parent,
    members,
    head,
    visible,
    onBack,
    onAssign,
    onEditUser,
}: Props) {
    return (
        <section
            className={`${visible ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col bg-cream-light`}
        >
            <header className="flex min-h-14 items-center gap-2.5 border-b border-line bg-white px-3 sm:px-5">
                <button
                    type="button"
                    aria-label="Back to departments"
                    title="Back to departments"
                    className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink md:hidden"
                    onClick={onBack}
                >
                    <Icon name="back" size={17} />
                </button>
                <div className="min-w-0">
                    <h2 className="truncate text-[14px] font-semibold text-ink">{department}</h2>
                    <p className="truncate text-[10.5px] text-muted">
                        {parent ? `Reports to ${parent}` : "Top-level department"}
                    </p>
                </div>
                <span className="ml-auto rounded-full bg-cream px-2 py-1 text-[10px] font-medium text-muted">
                    {members.length} {members.length === 1 ? "member" : "members"}
                </span>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
                <div className="mx-auto max-w-4xl space-y-3">
                    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3">
                        <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-ink">
                                {parent ? "Department head" : "Top head"}
                            </p>
                            <p className="mt-0.5 text-[10.5px] text-muted">
                                Assign or change this department’s leader
                            </p>
                        </div>
                        <DepartmentHeadSelect members={members} head={head} onAssign={onAssign} />
                    </section>
                    <MemberList members={members} onEdit={onEditUser} />
                </div>
            </div>
        </section>
    );
}
