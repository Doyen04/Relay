"use client";

import type { Dispatch, SetStateAction } from "react";
import AdminView from "@/components/admin/AdminView";
import ChatView from "@/components/chat/ChatView";
import type { Message, Person } from "@/models/types";

type Props = {
    view: "chat" | "admin";
    person: Person;
    people: Person[];
    setPeople: Dispatch<SetStateAction<Person[]>>;
    messages: Message[];
    setMessages: Dispatch<SetStateAction<Message[]>>;
    notify: (text: string) => void;
    onSwitch: () => void;
};

export default function RoleView({
    view,
    person,
    people,
    setPeople,
    messages,
    setMessages,
    notify,
    onSwitch,
}: Props) {
    return view === "admin" ? (
        <AdminView
            person={person}
            people={people}
            setPeople={setPeople}
            notify={notify}
            onSwitch={onSwitch}
        />
    ) : (
        <ChatView
            person={person}
            people={people}
            messages={messages}
            setMessages={setMessages}
            notify={notify}
            onSwitch={onSwitch}
        />
    );
}
