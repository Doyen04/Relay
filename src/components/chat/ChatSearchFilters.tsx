"use client";

import Icon from "@/components/ui/Icon";

type Props = {
    query: string;
    setQuery: (value: string) => void;
    unreadOnly: boolean;
    setUnreadOnly: (value: boolean) => void;
    unreadTotal: number;
};

export default function ChatSearchFilters({
    query,
    setQuery,
    unreadOnly,
    setUnreadOnly,
    unreadTotal,
}: Props) {
    return (
        <>
            <div className="px-5 pt-4">
                <label htmlFor="chat-search" className="sr-only">
                    Search chats
                </label>
                <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
                        <Icon name="search" size={18} />
                    </span>
                    <input
                        id="chat-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search chats"
                        className="min-h-11 w-full rounded-full border border-transparent bg-cream pr-4 pl-11 text-sm placeholder:text-placeholder focus:border-violet"
                    />
                </div>
            </div>
            <div role="group" aria-label="Filter chats" className="flex gap-2 px-5 py-3">
                {(
                    [
                        ["All", false],
                        [`Unread${unreadTotal ? ` (${unreadTotal})` : ""}`, true],
                    ] as const
                ).map(([label, value]) => (
                    <button
                        key={label}
                        aria-pressed={unreadOnly === value}
                        onClick={() => setUnreadOnly(value)}
                        className={`min-h-10 cursor-pointer rounded-full px-4 text-sm font-bold transition-colors ${unreadOnly === value ? "bg-violet text-white" : "bg-white ring-1 ring-line hover:bg-cream"}`}
                    >
                        {label}
                    </button>
                ))}
            </div>
        </>
    );
}
