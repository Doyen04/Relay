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
                find(r.id)?.online ? "Delivering now" : "Offline. Delivers when they return",
        },
    ];
    return (
        <div
            className="fixed inset-0 z-30 flex justify-end bg-plum/40 xl:static xl:z-auto xl:bg-transparent"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <aside
                aria-label="Message info"
                className="flex h-full w-full max-w-sm flex-col border-l border-line bg-white xl:w-[340px]"
            >
                <header className="flex min-h-[76px] items-center justify-between gap-3 border-b border-line px-5">
                    <h2 className="font-bold">Message info</h2>
                    <button
                        aria-label="Close message info"
                        title="Close"
                        className={iconButton}
                        onClick={onClose}
                    >
                        <Icon name="close" />
                    </button>
                </header>
                <div className="flex-1 overflow-y-auto p-5">
                    <div className="rounded-[22px] rounded-br-md bg-violet px-4 py-3 text-sm leading-6 text-white">
                        <p className="line-clamp-4 break-words whitespace-pre-wrap">
                            {messagePreview(message)}
                        </p>
                    </div>
                    <p className="mt-2 text-xs text-muted">Sent {stamp(message.time)}</p>
                    <dl className="mt-5 grid grid-cols-3 gap-2">
                        {(
                            [
                                ["Recipients", message.to.length],
                                ["Delivered", delivered],
                                ["Read", read],
                            ] as const
                        ).map(([label, value]) => (
                            <div key={label} className="rounded-2xl bg-cream p-3">
                                <dt className="text-xs font-semibold text-muted">{label}</dt>
                                <dd className="mt-1 text-2xl font-bold tracking-tight">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {groups
                        .filter((g) => g.list.length)
                        .map((g) => (
                            <section key={g.label} className="mt-6">
                                <h3 className="text-xs font-bold uppercase tracking-[.12em] text-muted">
                                    {g.label} · {g.list.length}
                                </h3>
                                <ul className="mt-2">
                                    {g.list.map((r) => {
                                        const p = find(r.id);
                                        return (
                                            <li key={r.id} className="flex items-center gap-3 py-2">
                                                <Avatar person={p} size="sm" presence />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-bold">
                                                        {p?.name ?? "Former member"}
                                                    </p>
                                                    <p className="truncate text-xs text-muted">
                                                        {g.detail(r)}
                                                    </p>
                                                </div>
                                                {p && !p.notifications && (
                                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream px-2 py-1 text-xs font-bold">
                                                        <Icon name="bellOff" size={13} />
                                                        Off
                                                        <span className="sr-only">
                                                            : notifications turned off
                                                        </span>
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
