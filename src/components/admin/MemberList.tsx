"use client";

import type { Person } from "@/models/types";
import { isHead } from "@/models/organization";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";

type Props = { members: Person[]; onEdit?: (person: Person) => void };

export default function MemberList({ members, onEdit }: Props) {
    return (
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <h3 className="border-b border-line px-5 py-3.5 text-[14px] font-semibold">
                Users · {members.length}
            </h3>
            <ul className="divide-y divide-line">
                {members.map((p) => (
                    <li
                        key={p.id}
                        className="flex flex-wrap items-center gap-3 px-5 py-3 transition-colors hover:bg-[#faf8fc]"
                    >
                        <Avatar person={p} presence size="sm" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-semibold">{p.name}</p>
                            {p.email && (
                                <p className="truncate text-[12px] text-[#655d6e]">{p.email}</p>
                            )}
                        </div>
                        {!p.notifications && (
                            <span title="Notifications off" className="text-danger">
                                <Icon name="bellOff" size={15} />
                                <span className="sr-only">Notifications off</span>
                            </span>
                        )}
                        <span
                            className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${isHead(p) ? "bg-violet text-white" : "bg-lilac text-plum"}`}
                        >
                            {p.role}
                        </span>
                        {onEdit && (
                            <button
                                type="button"
                                onClick={() => onEdit(p)}
                                aria-label={`Edit ${p.name}`}
                                title="Edit user"
                                className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#5f5768] transition-colors hover:bg-lilac/70 hover:text-ink"
                            >
                                <Icon name="edit" size={15} />
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}
