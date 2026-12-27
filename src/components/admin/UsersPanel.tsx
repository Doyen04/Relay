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
    return role === "Top head" || role === "Department head"
        ? "bg-lilac text-plum"
        : "bg-cream text-plum";
}

type SortKey =
    | "name"
    | "department"
    | "role"
    | "emailVerified"
    | "webAppInstalled"
    | "notifications"
    | "pushEnabled"
    | "online";

type SortState = { key: SortKey; direction: "asc" | "desc" };

function SortHeader({
    label,
    sortKey,
    sort,
    onSortAction,
    className = "px-2 py-2.5",
}: {
    label: string;
    sortKey: SortKey;
    sort: SortState;
    onSortAction: (key: SortKey) => void;
    className?: string;
}) {
    const active = sort.key === sortKey;
    return (
        <th
            className={className}
            aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
        >
            <button
                type="button"
                onClick={() => onSortAction(sortKey)}
                aria-label={`Sort by ${label}${active ? `, ${sort.direction}ending` : ""}`}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-1.5 py-1 text-left text-[10px] font-semibold tracking-[0.04em] text-muted uppercase transition-colors hover:bg-lilac hover:text-plum"
            >
                {label}
                <span className={active ? "text-violet" : "text-placeholder"}>
                    <span className={sort.direction === "asc" && active ? "rotate-180" : ""}>
                        <Icon name="chevronDown" size={12} />
                    </span>
                </span>
            </button>
        </th>
    );
}

function StatusPill({ label, state }: { label: string; state: "on" | "pending" | "off" }) {
    return (
        <span
            title={label}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-medium whitespace-nowrap ${
                state === "on"
                    ? "border-lilac-line bg-lilac text-plum"
                    : state === "pending"
                      ? "border-sand bg-cream text-plum"
                      : "border-line bg-cream-light text-muted"
            }`}
        >
            <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${state === "on" ? "bg-violet" : state === "pending" ? "bg-sand" : "bg-placeholder"}`}
            />
            {label}
        </span>
    );
}

type Props = {
    currentUser: Person;
    departments: Department[];
    people: Person[];
    onAddAction: () => void;
    onEditAction: (person: Person) => void;
    onRemoveAction: (person: Person) => void;
    onToggleNotificationsAction: (person: Person) => void;
};

export default function UsersPanel({
    currentUser,
    departments,
    people,
    onAddAction,
    onEditAction,
    onRemoveAction,
    onToggleNotificationsAction,
}: Props) {
    const [query, setQuery] = useState("");
    const [department, setDepartment] = useState("");
    const [role, setRole] = useState("");
    const [sort, setSort] = useState<SortState>({ key: "name", direction: "asc" });

    const departmentOptions = useMemo(
        () => [
            { value: "", label: "All departments" },
            ...departments.map((item) => ({ value: item.name, label: item.name })),
        ],
        [departments],
    );
    const stats = [
        { label: "Members", value: people.length },
        { label: "Email verified", value: people.filter((person) => person.emailVerified).length },
        { label: "App installed", value: people.filter((person) => person.webAppInstalled).length },
        {
            label: "Notifications on",
            value: people.filter((person) => person.notifications).length,
        },
    ];
    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return people.filter((person) => {
            if (department && person.department !== department) return false;
            if (role === "admin-access" ? !person.isAdmin : role && person.role !== role) {
                return false;
            }
            if (!needle) return true;
            return (
                person.name.toLowerCase().includes(needle) ||
                (person.email ?? "").toLowerCase().includes(needle) ||
                (person.title ?? "").toLowerCase().includes(needle) ||
                person.department.toLowerCase().includes(needle)
            );
        });
    }, [people, query, department, role]);
    const sorted = useMemo(() => {
        const direction = sort.direction === "asc" ? 1 : -1;
        return [...filtered].sort((left, right) => {
            const leftValue = left[sort.key];
            const rightValue = right[sort.key];
            const comparison =
                typeof leftValue === "boolean" && typeof rightValue === "boolean"
                    ? Number(leftValue) - Number(rightValue)
                    : String(leftValue).localeCompare(String(rightValue), undefined, {
                          sensitivity: "base",
                      });
            return comparison * direction || left.name.localeCompare(right.name);
        });
    }, [filtered, sort]);
    const hasFilters = Boolean(query.trim() || department || role);

    function sortBy(key: SortKey) {
        setSort((previous) => ({
            key,
            direction: previous.key === key && previous.direction === "asc" ? "desc" : "asc",
        }));
    }

    function clearFilters() {
        setQuery("");
        setDepartment("");
        setRole("");
    }

    return (
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="mx-auto max-w-[1440px] space-y-4">
                <section
                    aria-label="Member metrics"
                    className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
                >
                    {stats.map((stat) => (
                        <article
                            key={stat.label}
                            className="rounded-2xl border border-line bg-white px-3.5 py-3 "
                        >
                            <p className="text-[11px] font-medium text-muted">{stat.label}</p>
                            <p className="mt-1 text-[23px] leading-none font-semibold tracking-[-0.03em] text-ink">
                                {stat.value.toLocaleString()}
                            </p>
                        </article>
                    ))}
                </section>

                <section className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3 sm:flex-row sm:items-center">
                    <div className="relative min-w-0 flex-1">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-placeholder">
                            <Icon name="search" size={15} />
                        </span>
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search members"
                            aria-label="Search members by name, email, title, or department"
                            className="h-9 w-full rounded-xl border border-line bg-white pr-3 pl-9 text-[12px] text-plum placeholder:text-placeholder transition-colors hover:border-lilac-line focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                        <Select
                            aria-label="Filter by department"
                            value={department}
                            onChangeAction={setDepartment}
                            options={departmentOptions}
                            variant="admin"
                            className="sm:w-40"
                            triggerClassName="h-9 w-full rounded-xl border border-line bg-white px-2.5 text-[11.5px] text-plum transition-colors hover:border-lilac-line focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15"
                        />
                        <Select
                            aria-label="Filter by role"
                            value={role}
                            onChangeAction={setRole}
                            options={roleFilterOptions}
                            variant="admin"
                            className="sm:w-40"
                            triggerClassName="h-9 w-full rounded-xl border border-line bg-white px-2.5 text-[11.5px] text-plum transition-colors hover:border-lilac-line focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15"
                        />
                    </div>
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="h-9 shrink-0 cursor-pointer rounded-full px-2.5 text-[11.5px] font-semibold text-violet transition-colors hover:bg-lilac"
                        >
                            Reset
                        </button>
                    )}
                </section>

                <section className="overflow-hidden rounded-2xl border border-line bg-white ">
                    <header className="flex items-center justify-between border-b border-line px-4 py-2.5 sm:px-5">
                        <p className="text-[12px] font-semibold text-plum">
                            {filtered.length} {filtered.length === 1 ? "member" : "members"}
                            {hasFilters && (
                                <span className="font-normal text-muted"> of {people.length}</span>
                            )}
                        </p>
                        <button
                            type="button"
                            onClick={onAddAction}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-violet px-2.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-plum sm:hidden"
                        >
                            <Icon name="plus" size={14} />
                            Add member
                        </button>
                    </header>

                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                            <p className="text-[13px] font-semibold text-ink">
                                No matching members
                            </p>
                            <p className="mt-1 text-[11.5px] text-muted">
                                Try another name or filter.
                            </p>
                            {hasFilters && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="mt-3 cursor-pointer rounded-full border border-line px-3 py-1.5 text-[11px] font-semibold text-plum hover:bg-cream-light"
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1120px] border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-line bg-cream-light text-[10px] font-semibold tracking-[0.06em] text-muted uppercase">
                                        <SortHeader
                                            label="Member"
                                            sortKey="name"
                                            sort={sort}
                                            onSortAction={sortBy}
                                            className="py-2.5 pr-2 pl-4"
                                        />
                                        <SortHeader
                                            label="Email verified"
                                            sortKey="emailVerified"
                                            sort={sort}
                                            onSortAction={sortBy}
                                        />
                                        <SortHeader
                                            label="App installed"
                                            sortKey="webAppInstalled"
                                            sort={sort}
                                            onSortAction={sortBy}
                                        />
                                        <SortHeader
                                            label="Notifications"
                                            sortKey="notifications"
                                            sort={sort}
                                            onSortAction={sortBy}
                                        />
                                        <SortHeader
                                            label="Push"
                                            sortKey="pushEnabled"
                                            sort={sort}
                                            onSortAction={sortBy}
                                        />
                                        <SortHeader
                                            label="Department"
                                            sortKey="department"
                                            sort={sort}
                                            onSortAction={sortBy}
                                        />
                                        <SortHeader
                                            label="Role"
                                            sortKey="role"
                                            sort={sort}
                                            onSortAction={sortBy}
                                        />
                                        <SortHeader
                                            label="Presence"
                                            sortKey="online"
                                            sort={sort}
                                            onSortAction={sortBy}
                                        />
                                        <th className="py-2.5 pr-4 pl-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cream">
                                    {sorted.map((member) => {
                                        const isSelf = member.id === currentUser.id;
                                        return (
                                            <tr
                                                key={member.id}
                                                className="transition-colors hover:bg-cream-light/70"
                                            >
                                                <td className="py-3 pr-3 pl-4">
                                                    <div className="flex items-start gap-2.5">
                                                        <Avatar
                                                            person={member}
                                                            presence
                                                            size="sm"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <p className="truncate text-[12px] font-semibold text-ink">
                                                                    {member.name}
                                                                </p>
                                                                {isSelf && (
                                                                    <span className="rounded bg-cream px-1.5 py-0.5 text-[9px] font-semibold text-muted">
                                                                        You
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="mt-0.5 truncate text-[10.5px] text-muted">
                                                                {member.email ??
                                                                    `${member.id}@relay.demo`}
                                                                {member.title
                                                                    ? ` · ${member.title}`
                                                                    : ""}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-2 py-3">
                                                    <StatusPill
                                                        label={
                                                            member.emailVerified
                                                                ? "Verified"
                                                                : "Unverified"
                                                        }
                                                        state={
                                                            member.emailVerified ? "on" : "pending"
                                                        }
                                                    />
                                                </td>
                                                <td className="px-2 py-3">
                                                    <StatusPill
                                                        label={
                                                            member.webAppInstalled
                                                                ? "Installed"
                                                                : "Not detected"
                                                        }
                                                        state={
                                                            member.webAppInstalled ? "on" : "off"
                                                        }
                                                    />
                                                </td>
                                                <td className="px-2 py-3">
                                                    <StatusPill
                                                        label={member.notifications ? "On" : "Off"}
                                                        state={
                                                            member.notifications ? "on" : "pending"
                                                        }
                                                    />
                                                </td>
                                                <td className="px-2 py-3">
                                                    <StatusPill
                                                        label={
                                                            member.pushEnabled ? "Ready" : "No push"
                                                        }
                                                        state={member.pushEnabled ? "on" : "off"}
                                                    />
                                                </td>
                                                <td className="px-2 py-3 text-[11.5px] font-medium text-plum">
                                                    {member.department || "—"}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <div className="flex flex-wrap gap-1">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold whitespace-nowrap ${roleBadgeClass(member.role)}`}
                                                        >
                                                            {member.role}
                                                        </span>
                                                        {member.isAdmin && (
                                                            <span className="inline-flex rounded-full bg-plum px-2 py-1 text-[10px] font-semibold whitespace-nowrap text-white">
                                                                Admin
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
                                                        <span
                                                            className={`size-1.5 rounded-full ${member.online ? "bg-violet" : "bg-lilac-line"}`}
                                                        />
                                                        {member.online ? "Online" : "Offline"}
                                                    </span>
                                                </td>
                                                <td className="py-3 pr-4 pl-3">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onToggleNotificationsAction(member)
                                                            }
                                                            aria-label={`${member.notifications ? "Turn off" : "Turn on"} notifications for ${member.name}`}
                                                            title={
                                                                member.notifications
                                                                    ? "Notifications on"
                                                                    : "Notifications off"
                                                            }
                                                            className={`grid size-8 cursor-pointer place-items-center rounded-full transition-colors hover:bg-cream ${member.notifications ? "text-violet" : "text-muted"}`}
                                                        >
                                                            <Icon
                                                                name={
                                                                    member.notifications
                                                                        ? "bell"
                                                                        : "bellOff"
                                                                }
                                                                size={15}
                                                            />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onEditAction(member)}
                                                            aria-label={`Edit ${member.name}`}
                                                            title="Edit member"
                                                            className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink"
                                                        >
                                                            <Icon name="edit" size={15} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={isSelf}
                                                            onClick={() => onRemoveAction(member)}
                                                            aria-label={`Remove ${member.name}`}
                                                            title={
                                                                isSelf
                                                                    ? "You cannot remove yourself"
                                                                    : "Remove member"
                                                            }
                                                            className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-35"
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
                </section>
            </div>
        </div>
    );
}
