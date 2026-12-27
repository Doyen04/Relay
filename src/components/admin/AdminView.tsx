"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import ToastRegion from "@/components/ui/ToastRegion";
import { departmentTree, isHead, parentOf } from "@/models/organization";
import type { AvatarTone, Message, Person } from "@/models/types";
import AdminOverview from "./AdminOverview";
import DepartmentDetail from "./DepartmentDetail";
import DepartmentFormModal from "./DepartmentFormModal";
import DepartmentTree from "./DepartmentTree";
import UserFormModal, { type UserDraft } from "./UserFormModal";
import UsersPanel from "./UsersPanel";

type AdminSection = "overview" | "members" | "departments";
const tones: AvatarTone[] = ["lilac", "sand", "violet", "plum"];
const navigation: { id: AdminSection; label: string; icon: "layers" | "users" | "org" }[] = [
    { id: "overview", label: "Overview", icon: "layers" },
    { id: "members", label: "Members", icon: "users" },
    { id: "departments", label: "Departments", icon: "org" },
];

type Props = {
    person: Person;
    people: Person[];
    messages: Message[];
};

export default function AdminView({ person, people, messages }: Props) {
    const router = useRouter();
    const {
        departments,
        createDepartment,
        createUser,
        updateUser,
        deleteUser,
        assignHead,
        signOut,
    } = useAppState();
    const [section, setSection] = useState<AdminSection>("overview");
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [department, setDepartment] = useState(
        () => departments.find((item) => item.name === "IT")?.name ?? departments[0]?.name ?? "",
    );
    const [detail, setDetail] = useState(false);
    const [creating, setCreating] = useState(false);
    const [creatingDepartment, setCreatingDepartment] = useState(false);
    const [editing, setEditing] = useState<Person | null>(null);
    const [removing, setRemoving] = useState<Person | null>(null);
    const [toast, setToast] = useState("");

    const tree = departmentTree(departments);
    const members = people.filter((member) => member.department === department);
    const head = members.find(isHead);
    const parent = parentOf(department, departments);
    const existingEmails = people
        .map((member) => member.email)
        .filter((email): email is string => Boolean(email));

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => setToast(""), 4000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    useEffect(() => {
        if (!department && departments.length) {
            setDepartment(
                departments.find((item) => item.name === "IT")?.name ?? departments[0].name,
            );
        }
    }, [department, departments]);

    function notify(message: string) {
        setToast(message);
    }

    async function handleAssign(id: string) {
        try {
            await assignHead(department, id);
            notify(
                `${people.find((member) => member.id === id)?.name} is now head of ${department}.`,
            );
        } catch (err) {
            notify(err instanceof Error ? err.message : "Failed to assign department head.");
        }
    }

    async function handleCreateDepartment(input: { name: string; parent?: string }) {
        const created = await createDepartment(input);
        setCreatingDepartment(false);
        setDepartment(created.name);
        setDetail(true);
        notify(`${created.name} created.`);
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
                isAdmin: target.id === person.id ? target.isAdmin : draft.isAdmin,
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

    const sectionTitle = navigation.find((item) => item.id === section)?.label ?? "Overview";
    const sidebarWidth = sidebarCollapsed ? "w-[72px]" : "w-[72px] md:w-[248px]";

    return (
        <div className="flex h-dvh min-h-[520px] overflow-hidden bg-cream-light text-ink">
            <aside
                aria-label="Admin dashboard navigation"
                className={`${sidebarWidth} z-20 flex shrink-0 flex-col border-r border-violet/40 bg-plum px-2 py-4 text-white transition-[width] duration-200 md:px-3`}
            >
                <div
                    className={`mb-7 flex min-h-11 items-center ${sidebarCollapsed ? "justify-center" : "justify-center md:justify-start"}`}
                >
                    <div className="flex items-center gap-3 overflow-hidden">
                        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-white text-violet">
                            <Icon name="layers" size={21} />
                        </span>
                        {!sidebarCollapsed && (
                            <span className="hidden min-w-0 md:block">
                                <span className="block truncate text-[14px] font-bold tracking-[-0.02em]">
                                    Relay
                                </span>
                                <span className="block truncate text-[11px] text-white/70">
                                    Administration
                                </span>
                            </span>
                        )}
                    </div>
                </div>

                <nav aria-label="Admin sections" className="flex flex-col gap-1.5">
                    {navigation.map((item) => {
                        const active = section === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                aria-current={active ? "page" : undefined}
                                title={item.label}
                                onClick={() => setSection(item.id)}
                                className={`flex h-11 cursor-pointer items-center gap-3 rounded-full px-3 text-left text-[13px] font-semibold transition-colors ${sidebarCollapsed ? "justify-center" : "justify-center md:justify-start"} ${active ? "bg-lilac text-plum" : "text-lilac-line hover:bg-white/10 hover:text-white"}`}
                            >
                                <Icon name={item.icon} size={18} />
                                {!sidebarCollapsed && (
                                    <span className="hidden md:inline">{item.label}</span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                <div className="mt-auto border-t border-plum pt-3">
                    <div
                        className={`flex items-center gap-2 ${sidebarCollapsed ? "flex-col justify-center" : "justify-start"}`}
                    >
                        <Avatar person={person} size="sm" />
                        {!sidebarCollapsed && (
                            <span className="hidden min-w-0 md:block">
                                <span className="block max-w-32 truncate text-[11.5px] font-semibold">
                                    {person.name}
                                </span>
                                <span className="block truncate text-[10px] text-white/70">
                                    Admin access
                                </span>
                            </span>
                        )}
                        <button
                            type="button"
                            aria-label="Sign out"
                            title="Sign out"
                            onClick={async () => {
                                await signOut();
                                router.push("/sign-in");
                            }}
                            className={`${sidebarCollapsed ? "" : "ml-auto"} grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-lilac-line transition-colors hover:bg-white/10 hover:text-white`}
                        >
                            <Icon name="logout" size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex min-h-[76px] shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-3 sm:px-6 xl:px-8">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <button
                            type="button"
                            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
                            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink"
                        >
                            <span className={sidebarCollapsed ? "rotate-180" : ""}>
                                <Icon name="back" size={17} />
                            </span>
                        </button>
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold tracking-[0.12em] text-violet uppercase">
                                Church administration
                            </p>
                            <h1 className="mt-0.5 truncate text-[19px] font-bold tracking-[-0.03em] sm:text-[21px]">
                                {sectionTitle}
                            </h1>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        {section === "members" && (
                            <button
                                type="button"
                                onClick={() => setCreating(true)}
                                className="hidden h-9 cursor-pointer items-center gap-2 rounded-full bg-violet px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-plum sm:inline-flex"
                            >
                                <Icon name="plus" size={15} />
                                <span>Add member</span>
                            </button>
                        )}
                        <button
                            type="button"
                            aria-label="Back to messages"
                            onClick={() => router.push("/workspace")}
                            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3 text-[11.5px] font-semibold text-plum transition-colors hover:bg-cream-light sm:px-3.5 sm:text-[12px]"
                        >
                            <Icon name="chat" size={15} />
                            <span className="hidden sm:inline">Back to messages</span>
                        </button>
                    </div>
                </header>

                <main className="min-h-0 flex-1 overflow-y-auto">
                    {section === "overview" && (
                        <AdminOverview
                            people={people}
                            departments={departments}
                            messages={messages}
                            onManageMembersAction={() => setSection("members")}
                            onManageDepartmentsAction={() => setSection("departments")}
                        />
                    )}
                    {section === "members" && (
                        <UsersPanel
                            currentUser={person}
                            departments={departments}
                            people={people}
                            onAddAction={() => setCreating(true)}
                            onEditAction={setEditing}
                            onRemoveAction={setRemoving}
                            onToggleNotificationsAction={toggleNotifications}
                        />
                    )}
                    {section === "departments" && (
                        <div className="flex min-h-[calc(100dvh-77px)] overflow-hidden">
                            <aside
                                className={`${detail ? "hidden md:flex" : "flex"} min-w-0 flex-1 flex-col border-r border-line bg-white md:w-[300px] md:flex-none xl:w-[340px]`}
                            >
                                <div className="flex items-start justify-between gap-3 px-5 pt-5">
                                    <div className="min-w-0">
                                        <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
                                            Church structure
                                        </h2>
                                        <p className="mt-1 text-[12px] text-muted">
                                            Departments and their reporting lines
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setCreatingDepartment(true)}
                                        aria-label="Create department"
                                        title="Create department"
                                        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-violet text-white transition-colors hover:bg-plum"
                                    >
                                        <Icon name="plus" size={16} />
                                    </button>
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
                            </aside>
                            {department ? (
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
                            ) : (
                                <section className="grid min-w-0 flex-1 place-items-center p-6 text-center">
                                    <div>
                                        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-lilac text-violet">
                                            <Icon name="org" />
                                        </span>
                                        <h2 className="mt-4 text-[16px] font-semibold">
                                            No departments yet
                                        </h2>
                                        <p className="mt-1 text-[13px] text-muted">
                                            Add departments to start assigning leaders.
                                        </p>
                                    </div>
                                </section>
                            )}
                        </div>
                    )}
                </main>
            </div>

            {creatingDepartment && (
                <DepartmentFormModal
                    departments={departments}
                    onSaveAction={handleCreateDepartment}
                    onCloseAction={() => setCreatingDepartment(false)}
                />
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
                <Modal variant="admin" title="Remove member" close={() => setRemoving(null)}>
                    <p className="text-[14px] leading-6 text-muted">
                        Remove <strong className="font-semibold text-ink">{removing.name}</strong>
                        {removing.email ? ` (${removing.email})` : ""} from Relay? They will lose
                        access to the workspace.
                    </p>
                    <div className="mt-5 flex items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={() => setRemoving(null)}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-line bg-white px-4 text-[13px] font-medium text-plum transition-colors hover:bg-cream-light"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => handleRemove(removing)}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-danger px-4 text-[13px] font-semibold text-white transition-colors hover:opacity-90"
                        >
                            Remove member
                        </button>
                    </div>
                </Modal>
            )}
            <ToastRegion toast={toast} />
        </div>
    );
}
