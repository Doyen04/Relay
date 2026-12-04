"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { createInitialPeople, createSampleMessages } from "@/models/seed";
import type { Message, Person } from "@/models/types";

type AppState = {
  people: Person[];
  setPeople: Dispatch<SetStateAction<Person[]>>;
  messages: Message[];
  setMessages: Dispatch<SetStateAction<Message[]>>;
  user: string;
  enter: (id: string) => void;
  signOut: () => void;
};

const AppStateContext = createContext<AppState | null>(null);

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used within AppStateProvider");
  return value;
}

export default function AppStateProvider({ children }: { children: ReactNode }) {
  const [people, setPeople] = useState<Person[]>(() => createInitialPeople());
  const [messages, setMessages] = useState<Message[]>(() => createSampleMessages(Date.now()));
  const [user, setUser] = useState("");

  function enter(id: string) {
    const at = Date.now();
    setUser(id);
    setPeople(previous => previous.map(p => p.id === id ? { ...p, online: true } : p));
    setMessages(previous => previous.map(m => m.to.some(r => r.id === id && !r.delivered) ? { ...m, to: m.to.map(r => r.id === id && !r.delivered ? { ...r, delivered: at } : r) } : m));
  }

  function signOut() {
    setUser("");
  }

  return <AppStateContext.Provider value={{ people, setPeople, messages, setMessages, user, enter, signOut }}>{children}</AppStateContext.Provider>;
}
