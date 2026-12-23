import Avatar from "./Avatar";
import type { Person } from "@/models/types";
import { secondary } from "@/styles/ui-classes";

export default function ProfileCard({
    person,
    onSwitch,
}: {
    person: Person;
    onSwitch: () => void;
}) {
    return (
        <div className="m-3 flex items-center gap-3 rounded-2xl border border-sand bg-cream p-3">
            <Avatar person={person} presence />
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{person.name}</p>
                <p className="truncate text-xs text-muted">{person.role}</p>
            </div>
            <button className={`${secondary} !min-h-10 !px-4`} onClick={onSwitch}>
                Switch
            </button>
        </div>
    );
}
