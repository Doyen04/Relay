"use client";

import { useMemo, useState } from "react";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import Select from "@/components/ui/Select";
import { isHead } from "@/models/organization";
import type { Department, Person, Role } from "@/models/types";

const roleFilterOptions = [
    { value: "", label: "All roles" },
    { value: "Top head", label: "Top head" },
    { value: "Department head", label: "Department head" },
    { value: "Member", label: "Member" },
    { value: "admin-access", label: "Admin access" },
];

function roleBadgeClass(role: Role) {
    if (role === "Top head" || role === "Department head") return "bg-violet text-white";
    return "bg-lilac text-plum";
}

type Props = {
    currentUser: Person;
    departments: Department[];
    people: Person[];
    onAdd: () => void;
    onEdit: (person: Person) => void;
    onRemove: (person: Person) => void;
    onToggleNotifications: (person: Person) => void;
};

export default function UsersPanel({
    currentUser,
    departments,
    people,
    onAdd,
    onEdit,
    onRemove,
    onToggleNotifications,
}: Props) {
    const [query, setQuery] = useState("");
    const [department, setDepartment] = useState("");
    const [role, setRole] = useState("");

    const deptFilterOptions = useMemo(
        () => [
            { value: "", label: "All departments" },
            ...departments.map((d) => ({ value: d.name, label: d.name })),
        ],
        [departments],
    );

    const stats = useMemo(() => {
        const online = people.filter((p) => p.online).length;
        const heads = people.filter(isHead).length;
        const muted = people.filter((p) => !p.notifications).length;
        return [
            { label: "Total users", value: people.length },
            { label: "Online now", value: online },
            { label: "Heads", value: heads },
            { label: "Muted", value: muted },
        ];
    }, [people]);

    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return people.filter((p) => {
            if (department && p.department !== department) return false;
            if (role === "admin-access" ? !p.isAdmin : role && p.role !== role) return false;
            if (!needle) return true;
            return (
                p.name.toLowerCase().includes(needle) ||
                (p.email ?? "").toLowerCase().includes(needle) ||
                (p.title ?? "").toLowerCase().includes(needle) ||
                p.department.toLowerCase().includes(needle)
            );
        });
    }, [people, query, department, role]);

    const hasFilters = Boolean(query.trim() || department || role);

    function clearFilters() {
        setQuery("");
        setDepartment("");
        setRole("");
    }

    return (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
            <div className="mx-auto max-w-5xl space-y-5">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-line bg-white px-4 py-3.5"
                        >
                            <p className="text-[12px] font-medium text-[#655d6e]">{stat.label}</p>
                            <p className="mt-1 text-[26px] leading-none font-semibold tracking-[-0.03em] text-ink">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#7a7284]">
                            <Icon name="search" size={16} />
                        </span>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search users by name, email, or title"
                            aria-label="Search users"
                            className="h-10 w-full rounded-[10px] border border-[#d9d0e1] bg-white pr-3.5 pl-10 text-[13.5px] text-ink placeholder:text-[#7a7284] transition-colors hover:border-[#b7a9c6] focus:border-violet focus:outline-none focus:ring-3 focus:ring-violet/12"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0">
                        <Select
                            aria-label="Filter by department"
                            value={department}
                            onChangeAction={setDepartment}
                            placeholder="All departments"
                            options={deptFilterOptions}
                            className="sm:w-44"
                            triggerClassName="h-10 w-full rounded-[10px] border border-[#d9d0e1] bg-white px-3 text-[13px] text-ink transition-colors hover:border-[#b7a9c6] focus:border-violet focus:outline-none focus:ring-3 focus:ring-violet/12"
                        />
                        <Select
                            aria-label="Filter by role"
                            value={role}
                            onChangeAction={setRole}
                            placeholder="All roles"
                            options={roleFilterOptions}
                            className="sm:w-44"
                            triggerClassName="h-10 w-full rounded-[10px] border border-[#d9d0e1] bg-white px-3 text-[13px] text-ink transition-colors hover:border-[#b7a9c6] focus:border-violet focus:outline-none focus:ring-3 focus:ring-violet/12"
                        />
                    </div>
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="h-10 shrink-0 cursor-pointer rounded-[10px] px-3 text-[13px] font-medium text-violet transition-colors hover:bg-lilac/60"
                        >
                            Reset
                        </button>
                    )}
                </div>

                <div className="overflow-hidden rounded-2xl border border-line bg-white">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
                        <p className="text-[13px] font-semibold text-ink">
                            {filtered.length} {filtered.length === 1 ? "user" : "users"}
                            {hasFilters && (
                                <span className="font-normal text-[#655d6e]">
                                    {" "}
                                    of {people.length}
                                </span>
                            )}
                        </p>
                        <button
                            type="button"
                            onClick={onAdd}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-violet px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#51238a] sm:hidden"
                        >
                            <Icon name="plus" size={14} />
                            Add
                        </button>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                            <p className="text-[14px] font-semibold text-ink">No matching users</p>
                            <p className="mt-1 text-[13px] text-[#655d6e]">
                                Try adjusting your search or filters.
                            </p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 h-9 cursor-pointer rounded-[10px] border border-[#d9d0e1] bg-white px-4 text-[13px] font-medium text-ink transition-colors hover:bg-[#faf8fc]"
                            >
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-line bg-[#faf8fc] text-[11.5px] font-semibold tracking-[0.04em] text-[#655d6e] uppercase">
                                        <th className="py-2.5 pr-3 pl-5">User</th>
                                        <th className="px-3 py-2.5">Department</th>
                                        <th className="px-3 py-2.5">Role</th>
                                        <th className="px-3 py-2.5">Status</th>
                                        <th className="py-2.5 pr-5 pl-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line/80">
                                    {filtered.map((user) => {
                                        const isSelf = user.id === currentUser.id;
                                        return (
                                            <tr
                                                key={user.id}
                                                className="group transition-colors hover:bg-[#faf8fc]"
                                            >
                                                <td className="py-3 pr-3 pl-5">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar person={user} presence size="sm" />
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <p className="truncate text-[13.5px] font-semibold text-ink">
                                                                    {user.name}
                                                                </p>
                                                                {isSelf && (
                                                                    <span className="rounded-md bg-cream px-1.5 py-0.5 text-[10.5px] font-semibold text-plum ring-1 ring-sand">
                                                                        You
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="truncate text-[12.5px] text-[#655d6e]">
                                                                {user.email ??
                                                                    `${user.id}@relay.demo`}
                                                                {user.title
                                                                    ? ` · ${user.title}`
                                                                    : ""}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3 text-[13px] font-medium text-ink">
                                                    {user.department}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${roleBadgeClass(user.role)}`}
                                                        >
                                                            {user.role}
                                                        </span>
                                                        {user.isAdmin && (
                                                            <span className="inline-flex rounded-full bg-plum px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap text-cream">
                                                                Admin access
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5f5768]">
                                                        <span
                                                            className={`size-2 rounded-full ${user.online ? "bg-violet" : "bg-[#cfc6d8]"}`}
                                                        />
                                                        {user.online ? "Online" : "Offline"}
                                                    </span>
                                                </td>
                                                <td className="py-3 pr-5 pl-3">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onToggleNotifications(user)
                                                            }
                                                            aria-label={`${user.notifications ? "Mute" : "Unmute"} notifications for ${user.name}`}
                                                            title={
                                                                user.notifications
                                                                    ? "Notifications on"
                                                                    : "Notifications off"
                                                            }
                                                            className={`grid size-8 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-lilac/70 ${user.notifications ? "text-[#5f5768]" : "text-danger"}`}
                                                        >
                                                            <Icon
                                                                name={
                                                                    user.notifications
                                                                        ? "bell"
                                                                        : "bellOff"
                                                                }
                                                                size={15}
                                                            />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onEdit(user)}
                                                            aria-label={`Edit ${user.name}`}
                                                            title="Edit user"
                                                            className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#5f5768] transition-colors hover:bg-lilac/70 hover:text-ink"
                                                        >
                                                            <Icon name="edit" size={15} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={isSelf}
                                                            onClick={() => onRemove(user)}
                                                            aria-label={`Remove ${user.name}`}
                                                            title={
                                                                isSelf
                                                                    ? "You cannot remove yourself"
                                                                    : "Remove user"
                                                            }
                                                            className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#5f5768] transition-colors hover:bg-danger-soft hover:text-danger disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#5f5768]"
                                                        >
                                                            <Icon name="trash" size={15} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
