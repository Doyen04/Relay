"use client";

import type { Person, Thread } from "@/models/types";
import Icon from "@/components/ui/Icon";
import ProfileCard from "@/components/ui/ProfileCard";
import ChatSearchFilters from "./ChatSearchFilters";
import ThreadList from "./ThreadList";

type Props = {
    person: Person;
    people: Person[];
    shown: Thread[];
    activeKey: string;
    query: string;
    setQuery: (value: string) => void;
    unreadOnly: boolean;
    setUnreadOnly: (value: boolean) => void;
    unreadTotal: number;
    onNewChat: () => void;
    onOpen: (key: string) => void;
    onSwitch: () => void;
    title: (ids: string[]) => string;
};

export default function ChatSidebar({
    person,
    people,
    shown,
    activeKey,
    query,
    setQuery,
    unreadOnly,
    setUnreadOnly,
    unreadTotal,
    onNewChat,
    onOpen,
    onSwitch,
    title,
}: Props) {
    return (
        <aside
            className={`${activeKey ? "hidden md:flex" : "flex"} min-w-0 flex-1 flex-col border-r border-line md:w-[340px] md:flex-none lg:w-[372px]`}
        >
            <div className="flex items-center justify-between gap-3 px-5 pt-5">
                <h1 className="text-[28px] font-bold tracking-[-.045em]">Chats</h1>
                <button
                    aria-label="New message"
                    title="New message"
                    className="grid size-11 cursor-pointer place-items-center rounded-full bg-violet text-white transition-colors hover:bg-[#502490]"
                    onClick={onNewChat}
                >
                    <Icon name="compose" size={19} />
                </button>
            </div>
            <ChatSearchFilters
                query={query}
                setQuery={setQuery}
                unreadOnly={unreadOnly}
                setUnreadOnly={setUnreadOnly}
                unreadTotal={unreadTotal}
            />
            <ThreadList
                threads={shown}
                person={person}
                people={people}
                activeKey={activeKey}
                unreadOnly={unreadOnly}
                query={query}
                title={title}
                onOpen={onOpen}
            />
            <ProfileCard person={person} onSwitch={onSwitch} />
        </aside>
    );
}
