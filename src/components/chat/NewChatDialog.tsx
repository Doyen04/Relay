"use client";

import { useState } from "react";
import type { Person } from "@/models/types";
import Modal from "@/components/ui/Modal";
import { primary, secondary } from "@/styles/ui-classes";
import RecipientRow from "./RecipientRow";

type Props = {
    person: Person;
    choices: Person[];
    onClose: () => void;
    onStart: (ids: string[]) => void;
};

export default function NewChatDialog({ person, choices, onClose, onStart }: Props) {
    const [selected, setSelected] = useState<string[]>([]);
    const team = choices.filter((p) => p.department === person.department && p.role === "Member");
    const allTeam = team.length > 0 && team.every((p) => selected.includes(p.id));
    const toggle = (id: string, on: boolean) =>
        setSelected((previous) => (on ? [...previous, id] : previous.filter((x) => x !== id)));
    return (
        <Modal title="New message" close={onClose}>
            {person.role === "Department head" && team.length > 1 && (
                <button
                    type="button"
                    className={`${secondary} mb-3`}
                    onClick={() =>
                        setSelected((previous) =>
                            allTeam
                                ? previous.filter((id) => !team.some((p) => p.id === id))
                                : [...new Set([...previous, ...team.map((p) => p.id)])],
                        )
                    }
                >
                    {allTeam ? "Clear whole department" : "Select whole department"}
                </button>
            )}
            {choices.length ? (
                <fieldset className="min-w-0">
                    <legend className="sr-only">Recipients</legend>
                    {choices.map((p) => (
                        <RecipientRow
                            key={p.id}
                            person={p}
                            checked={selected.includes(p.id)}
                            onChange={(on) => toggle(p.id, on)}
                        />
                    ))}
                </fieldset>
            ) : (
                <p className="rounded-2xl bg-cream p-4 text-sm font-bold">No one to message</p>
            )}
            <div className="mt-4 flex justify-end border-t border-line pt-4">
                <button
                    className={primary}
                    disabled={!selected.length}
                    onClick={() => onStart(selected)}
                >
                    {selected.length > 1 ? `Message ${selected.length} people` : "Start chat"}
                </button>
            </div>
        </Modal>
    );
}
