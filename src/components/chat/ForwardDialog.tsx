"use client";

import { useState } from "react";
import type { Message, Person } from "@/models/types";
import { messagePreview } from "@/models/messaging";
import Modal from "@/components/ui/Modal";
import { primary, secondary } from "@/styles/ui-classes";
import RecipientRow from "./RecipientRow";

type Props = {
    message: Message;
    sender: string;
    team: Person[];
    onClose: () => void;
    onForward: (ids: string[], note: string) => void;
};

export default function ForwardDialog({ message, sender, team, onClose, onForward }: Props) {
    const [selected, setSelected] = useState(team.map((p) => p.id));
    const [note, setNote] = useState("");
    return (
        <Modal title="Forward to my team" close={onClose}>
            <div className="mb-4 rounded-2xl border border-sand bg-cream p-4 text-sm">
                <p className="font-bold">From {sender}</p>
                <p className="mt-1 line-clamp-3 leading-6 whitespace-pre-wrap">
                    {messagePreview(message)}
                </p>
            </div>
            <fieldset className="min-w-0">
                <legend className="sr-only">Recipients</legend>
                {team.map((p) => (
                    <RecipientRow
                        key={p.id}
                        person={p}
                        checked={selected.includes(p.id)}
                        onChange={(on) =>
                            setSelected((previous) =>
                                on ? [...previous, p.id] : previous.filter((id) => id !== p.id),
                            )
                        }
                    />
                ))}
            </fieldset>
            <label htmlFor="forward-note" className="sr-only">
                Note
            </label>
            <textarea
                id="forward-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Add a note"
                className="mt-4 w-full resize-none rounded-xl border border-line px-3 py-2.5 text-sm placeholder:text-placeholder"
            />
            <div className="mt-4 flex justify-end gap-2 border-t border-line pt-4">
                <button className={secondary} onClick={onClose}>
                    Cancel
                </button>
                <button
                    className={primary}
                    disabled={!selected.length}
                    onClick={() => onForward(selected, note)}
                >
                    Forward
                </button>
            </div>
        </Modal>
    );
}
