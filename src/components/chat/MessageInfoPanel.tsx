"use client";

import type { Message, Person, Receipt } from "@/models/types";
import { messagePreview } from "@/models/messaging";
import { stamp } from "@/models/format";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import { iconButton } from "@/styles/ui-classes";

type Props = {
    message: Message;
    people: Person[];
    onClose: () => void;
};

export default function MessageInfoPanel({ message, people, onClose }: Props) {
    const find = (id: string) => people.find((p) => p.id === id);
    const delivered = message.to.filter((r) => r.delivered).length;
    const read = message.to.filter((r) => r.read).length;
    const groups: { label: string; list: Receipt[]; detail: (r: Receipt) => string }[] = [
        {
            label: "Read",
            list: message.to.filter((r) => r.read),
            detail: (r) => `Read ${stamp(r.read!)}`,
        },
        {
            label: "Delivered, not read",
            list: message.to.filter((r) => r.delivered && !r.read),
            detail: (r) => `Delivered ${stamp(r.delivered!)}`,
        },
        {
            label: "Not delivered yet",
            list: message.to.filter((r) => !r.delivered),
            detail: (r) =>
                find(r.id)?.online ? "Delivering now" : "Waiting for them to come online",
        },
    ];
    return (
        <div
            className="fixed inset-0 z-30 flex justify-end bg-ink/30 backdrop-blur-[2px] xl:static xl:z-auto xl:bg-transparent xl:backdrop-blur-0"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <aside
                aria-label="Message info"
                className="flex h-full w-full max-w-sm flex-col border-l border-line bg-white shadow-2xl xl:w-[340px] xl:shadow-none"
            >
                <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4 sm:px-5">
                    <h2 className="text-base font-bold tracking-tight">Message info</h2>
                    <button
                        aria-label="Close message info"
                        title="Close"
                        className={iconButton}
                        onClick={onClose}
                    >
                        <Icon name="close" size={19} />
                    </button>
                </header>
                <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                    <div className="rounded-2xl border border-line bg-cream-light p-3.5">
                        <p className="line-clamp-3 break-words whitespace-pre-wrap text-sm leading-5">
                            {messagePreview(message)}
                        </p>
                        <p className="mt-2 border-t border-line/70 pt-2 text-xs text-muted">
                            Sent {stamp(message.time)}
                        </p>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2">
                        {(
                            [
                                ["Recipients", message.to.length],
                                ["Delivered", delivered],
                                ["Read", read],
                            ] as const
                        ).map(([label, value]) => (
                            <div
                                key={label}
                                className="rounded-xl border border-line/70 bg-white px-3 py-2.5"
                            >
                                <dt className="text-[11px] font-semibold text-muted">{label}</dt>
                                <dd className="mt-0.5 text-xl font-bold leading-6 tracking-tight">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    {groups
                        .filter((g) => g.list.length)
                        .map((g) => (
                            <section key={g.label} className="mt-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-bold text-ink">{g.label}</h3>
                                    <span className="rounded-full bg-lilac px-2 py-0.5 text-[11px] font-bold text-violet">
                                        {g.list.length}
                                    </span>
                                </div>
                                <ul className="mt-1 divide-y divide-line/70">
                                    {g.list.map((r) => {
                                        const p = find(r.id);
                                        return (
                                            <li
                                                key={r.id}
                                                className="flex min-h-14 items-center gap-3 py-2"
                                            >
                                                <Avatar person={p} size="sm" presence />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold">
                                                        {p?.name ?? "Former member"}
                                                    </p>
                                                    <p className="truncate text-xs text-muted">
                                                        {g.detail(r)}
                                                    </p>
                                                </div>
                                                {p && !p.notifications && (
                                                    <span
                                                        title="Notifications turned off"
                                                        aria-label="Notifications turned off"
                                                        className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-muted"
                                                    >
                                                        <Icon name="bellOff" size={14} />
                                                    </span>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        ))}
                </div>
            </aside>
        </div>
    );
}
