import Avatar from "./Avatar";
import type { Person } from "@/models/types";

export default function ProfileCard({ person }: { person: Person }) {
    return (
        <div className="m-3 flex items-center gap-3 rounded-2xl border border-sand bg-cream p-3">
            <Avatar person={person} presence />
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{person.name}</p>
                <p className="truncate text-xs text-muted">{person.role}</p>
            </div>
        </div>
    );
}
