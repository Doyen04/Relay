"use client";

import type { Person } from "@/models/types";
import { isHead } from "@/models/organization";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";

type Props = { members: Person[] };

export default function MemberList({ members }: Props) {
  return (
    <div className="rounded-3xl border border-line">
      <h3 className="border-b border-line px-5 py-4 font-bold">Users · {members.length}</h3>
      <ul className="divide-y divide-line">{members.map((p) => <li key={p.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
        <Avatar person={p} presence />
        <p className="min-w-0 flex-1 truncate text-sm font-bold">{p.name}</p>
        {!p.notifications && <span title="Notifications off" className="text-muted"><Icon name="bellOff" size={16} /><span className="sr-only">Notifications off</span></span>}
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${isHead(p) ? "bg-violet text-white" : "bg-lilac"}`}>{p.role}</span>
      </li>)}</ul>
    </div>
  );
}
