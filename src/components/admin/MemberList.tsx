"use client";

import type { Person } from "@/models/types";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import MemberSignals from "./MemberSignals";

type Props = { members: Person[]; onEdit?: (person: Person) => void };

export default function MemberList({ members, onEdit }: Props) {
    return (
        <section className="overflow-hidden rounded-2xl border border-line bg-white">
            <header className="flex items-center justify-between border-b border-line px-4 py-3">
                <h3 className="text-[12px] font-semibold text-ink">Members</h3>
                <span className="rounded-full bg-cream px-2 py-1 text-[10px] font-medium tabular-nums text-muted">
                    {members.length}
                </span>
            </header>
            {members.length ? (
                <ul className="divide-y divide-cream">
                    {members.map((member) => (
                        <li
                            key={member.id}
                            className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 transition-colors hover:bg-cream-light/70"
                        >
                            <Avatar person={member} presence size="sm" />
                            <div className="min-w-[150px] flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="truncate text-[12px] font-semibold text-ink">
                                        {member.name}
                                    </p>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${member.role === "Member" ? "bg-cream text-muted" : "bg-lilac text-plum"}`}
                                    >
                                        {member.role}
                                    </span>
                                </div>
                                <p className="mt-0.5 truncate text-[10.5px] text-muted">
                                    {member.email ?? `${member.id}@relay.demo`}
                                    {member.title ? ` · ${member.title}` : ""}
                                </p>
                                <div className="mt-1.5">
                                    <MemberSignals person={member} compact />
                                </div>
                            </div>
                            {onEdit && (
                                <button
                                    type="button"
                                    onClick={() => onEdit(member)}
                                    aria-label={`Edit ${member.name}`}
                                    title="Edit member"
                                    className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink"
                                >
                                    <Icon name="edit" size={15} />
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="px-4 py-6 text-center text-[11.5px] text-muted">
                    No members are assigned to this department.
                </p>
            )}
        </section>
    );
}
