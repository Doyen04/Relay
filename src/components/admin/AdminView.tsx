"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useAppState } from "@/components/AppStateProvider";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import ProfileCard from "@/components/ui/ProfileCard";
import { departmentTree, isHead, parentOf } from "@/models/organization";
import type { AvatarTone, Person } from "@/models/types";
import DepartmentDetail from "./DepartmentDetail";
import DepartmentTree from "./DepartmentTree";
import UserFormModal, { type UserDraft } from "./UserFormModal";
import UsersPanel from "./UsersPanel";

type AdminTab = "users" | "departments";
const tones: AvatarTone[] = ["lilac", "sand", "violet", "plum"];

type Props = {
    person: Person;
    people: Person[];
    setPeople: Dispatch<SetStateAction<Person[]>>;
    notify: (text: string) => void;
    onSwitch: () => void;
};

export default function AdminView({ person, people, notify, onSwitch }: Props) {
    const { departments, createUser, updateUser, deleteUser, assignHead } = useAppState();
    const [tab, setTab] = useState<AdminTab>("users");
    const [department, setDepartment] = useState("Operations");
    const [detail, setDetail] = useState(false);
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Person | null>(null);
    const [removing, setRemoving] = useState<Person | null>(null);

    const tree = departmentTree(departments);
    const members = people.filter((p) => p.department === department && p.role !== "Administrator");
    const head = members.find(isHead);
    const parent = parentOf(department, departments);
    const existingEmails = people
        .map((p) => p.email)
        .filter((email): email is string => Boolean(email));

    async function handleAssign(id: string) {
        try {
            await assignHead(department, id);
            notify(`${people.find((p) => p.id === id)?.name} is now head of ${department}.`);
        } catch (err) {
            notify(err instanceof Error ? err.message : "Failed to assign department head.");
        }
    }

    async function handleCreate(draft: UserDraft) {
        try {
            await createUser({
                name: draft.name,
                email: draft.email,
                title: draft.title || undefined,
                department: draft.department,
                role: draft.role,
                notifications: draft.notifications,
                avatarColor: tones[people.length % tones.length],
            });
            setCreating(false);
            notify(`${draft.name} added to ${draft.department}.`);
        } catch (err) {
            notify(err instanceof Error ? err.message : "Failed to add user.");
        }
    }

    async function handleUpdate(target: Person, draft: UserDraft) {
        try {
            await updateUser(target.id, {
                name: draft.name,
                email: draft.email,
                title: draft.title || null,
                department: draft.department,
                role: target.id === person.id ? target.role : draft.role,
                notifications: draft.notifications,
            });
            setEditing(null);
            notify(`${draft.name} updated.`);
        } catch (err) {
            notify(err instanceof Error ? err.message : "Failed to update user.");
        }
    }

    async function handleRemove(target: Person) {
        try {
            await deleteUser(target.id);
            setRemoving(null);
            notify(`${target.name} removed.`);
        } catch (err) {
            notify(err instanceof Error ? err.message : "Failed to remove user.");
        }
    }

    async function toggleNotifications(target: Person) {
        try {
            await updateUser(target.id, { notifications: !target.notifications });
            notify(
                `Notifications turned ${target.notifications ? "off" : "on"} for ${target.name}.`,
            );
        } catch (err) {
            notify(err instanceof Error ? err.message : "Failed to update notifications.");
        }
    }

    return (
        <div className="flex min-w-0 flex-1 flex-col bg-[#faf9fb]">
            {/* Shared admin header */}
            <header className="flex min-h-[68px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-4 py-2.5 sm:px-7">
                <div className="flex items-center gap-4">
                    <h1 className="text-[20px] font-bold tracking-[-0.03em] text-ink">Admin</h1>
                    <div
                        role="tablist"
                        aria-label="Admin sections"
                        className="inline-flex rounded-[10px] border border-line bg-[#faf8fc] p-0.5"
                    >
                        {(
                            [
                                { id: "users", label: "Users" },
                                { id: "departments", label: "Departments" },
                            ] as const
                        ).map((item) => {
                            const active = tab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setTab(item.id)}
                                    className={`h-8 cursor-pointer rounded-[8px] px-3.5 text-[13px] font-semibold transition-colors ${active ? "bg-white text-ink shadow-[0_1px_2px_rgba(41,24,62,0.08)]" : "text-[#655d6e] hover:text-ink"}`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={onSwitch}
                        className="hidden h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-[#d9d0e1] bg-white px-3 text-[13px] font-medium text-ink transition-colors hover:bg-[#faf8fc] sm:inline-flex"
                    >
                        <Avatar person={person} size="sm" />
                        <span>Preview as</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setCreating(true)}
                        className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-violet px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#51238a] sm:inline-flex"
                    >
                        <Icon name="plus" size={15} />
                        <span>Add user</span>
                    </button>
                </div>
            </header>

            {/* Main content */}
            {tab === "users" ? (
                <UsersPanel
                    currentUser={person}
                    departments={departments}
                    people={people}
                    onAdd={() => setCreating(true)}
                    onEdit={setEditing}
                    onRemove={setRemoving}
                    onToggleNotifications={toggleNotifications}
                />
            ) : (
                <div className="flex min-h-0 flex-1 overflow-hidden">
                    <aside
                        className={`${detail ? "hidden md:flex" : "flex"} min-w-0 flex-1 flex-col border-r border-line bg-white md:w-[320px] md:flex-none lg:w-[356px]`}
                    >
                        <div className="px-5 pt-4">
                            <h2 className="text-[16px] font-bold tracking-[-0.02em] text-ink">
                                Organisation
                            </h2>
                        </div>
                        <DepartmentTree
                            tree={tree}
                            people={people}
                            selected={department}
                            onSelect={(name) => {
                                setDepartment(name);
                                setDetail(true);
                            }}
                        />
                        <ProfileCard person={person} onSwitch={onSwitch} />
                    </aside>
                    <DepartmentDetail
                        department={department}
                        parent={parent}
                        members={members}
                        head={head}
                        visible={detail}
                        onBack={() => setDetail(false)}
                        onAssign={handleAssign}
                        onEditUser={setEditing}
                    />
                </div>
            )}

            {creating && (
                <UserFormModal
                    mode="create"
                    departments={departments}
                    existingEmails={existingEmails}
                    onSave={handleCreate}
                    onClose={() => setCreating(false)}
                />
            )}

            {editing && (
                <UserFormModal
                    mode="edit"
                    departments={departments}
                    initial={editing}
                    existingEmails={existingEmails}
                    isSelf={editing.id === person.id}
                    onSave={(draft) => handleUpdate(editing, draft)}
                    onClose={() => setEditing(null)}
                />
            )}

            {removing && (
                <Modal title="Remove user" close={() => setRemoving(null)}>
                    <p className="text-[14px] leading-6 text-[#5f5768]">
                        Remove <strong className="font-semibold text-ink">{removing.name}</strong>
                        {removing.email ? ` (${removing.email})` : ""} from Relay? They will lose
                        access to the workspace.
                    </p>
                    <div className="mt-5 flex items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={() => setRemoving(null)}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#d9d0e1] bg-white px-4 text-[13px] font-medium text-ink transition-colors hover:bg-[#faf8fc]"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => handleRemove(removing)}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] bg-danger px-4 text-[13px] font-semibold text-white transition-colors hover:opacity-90"
                        >
                            Remove user
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}
