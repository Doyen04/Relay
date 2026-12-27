"use client";

import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import { isHead } from "@/models/organization";
import {
    Area,
    AreaChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import type { Department, Message, Person } from "@/models/types";
import MemberSignals from "./MemberSignals";

type Props = {
    people: Person[];
    departments: Department[];
    messages: Message[];
    onManageMembersAction: () => void;
    onManageDepartmentsAction: () => void;
};

const chartColors = ["#622ba2", "#8e5bc2", "#29183e", "#cbb2e5", "#a77ccf", "#b99d7a"];

function activityForLastWeek(messages: Message[]) {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setHours(0, 0, 0, 0);
        date.setDate(today.getDate() - (6 - index));
        const count = messages.filter((message) => {
            const sent = new Date(message.time);
            return (
                sent.getFullYear() === date.getFullYear() &&
                sent.getMonth() === date.getMonth() &&
                sent.getDate() === date.getDate()
            );
        }).length;
        return {
            key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
            label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
            dateLabel: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
                date,
            ),
            count,
        };
    });
}

function MetricCard({
    label,
    value,
    icon,
}: {
    label: string;
    value: number;
    icon: "users" | "mail" | "org" | "bell" | "shield";
}) {
    return (
        <article className="rounded-2xl border border-line bg-white p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-muted">{label}</span>
                <span className="grid size-8 place-items-center rounded-full bg-lilac text-violet">
                    <Icon name={icon} size={16} />
                </span>
            </div>
            <p className="mt-3 text-[26px] leading-none font-semibold tracking-[-0.04em] text-ink">
                {value.toLocaleString()}
            </p>
        </article>
    );
}

export default function AdminOverview({
    people,
    departments,
    messages,
    onManageMembersAction,
    onManageDepartmentsAction,
}: Props) {
    const heads = people.filter(isHead);
    const trend = activityForLastWeek(messages);

    const departmentNames = new Set(departments.map((department) => department.name));
    const allDepartments = departments
        .map((department) => ({
            name: department.name,
            count: people.filter((person) => person.department === department.name).length,
        }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const unassignedCount = people.filter(
        (person) => !departmentNames.has(person.department),
    ).length;
    const overflowCount = allDepartments.slice(5).reduce((sum, item) => sum + item.count, 0);
    const visibleDepartments = allDepartments.slice(0, 5);
    const groupedCount = overflowCount + unassignedCount;
    if (groupedCount > 0) {
        visibleDepartments.push({
            name: overflowCount > 0 ? "Other / unassigned" : "Unassigned",
            count: groupedCount,
        });
    }

    const verifiedCount = people.filter((person) => person.emailVerified).length;
    const installedCount = people.filter((person) => person.webAppInstalled).length;
    const notificationsCount = people.filter((person) => person.notifications).length;

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-5 p-4 sm:p-6 xl:p-7">
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white px-5 py-4 sm:px-6">
                <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] text-violet uppercase">
                        Church overview
                    </p>
                    <h2 className="mt-1 text-[21px] leading-tight font-semibold tracking-[-0.035em] text-ink sm:text-[25px]">
                        Your church, at a glance
                    </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={onManageMembersAction}
                        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-violet px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-plum"
                    >
                        <Icon name="users" size={15} />
                        Members
                    </button>
                    <button
                        type="button"
                        onClick={onManageDepartmentsAction}
                        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3.5 text-[12px] font-semibold text-plum transition-colors hover:bg-cream-light"
                    >
                        <Icon name="org" size={15} />
                        Departments
                    </button>
                </div>
            </section>

            <section
                aria-label="Church member metrics"
                className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"
            >
                <MetricCard label="Members" value={people.length} icon="users" />
                <MetricCard label="Department heads" value={heads.length} icon="shield" />
                <MetricCard label="Email verified" value={verifiedCount} icon="mail" />
                <MetricCard label="App installed" value={installedCount} icon="org" />
                <MetricCard label="Notifications on" value={notificationsCount} icon="bell" />
            </section>

            <section className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
                <article className="rounded-2xl border border-line bg-white p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-[14px] font-semibold text-ink">Message activity</h3>
                            <p className="mt-1 text-[11.5px] text-muted">
                                Daily messages over the last seven days
                            </p>
                        </div>
                        <span className="grid size-8 place-items-center rounded-full bg-lilac text-violet">
                            <Icon name="chart" size={16} />
                        </span>
                    </div>
                    <div
                        role="img"
                        aria-label="Area chart of messages sent each day during the last seven days"
                        className="mt-3 h-[220px] w-full"
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={trend}
                                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient
                                        id="message-area-fill"
                                        x1="0"
                                        x2="0"
                                        y1="0"
                                        y2="1"
                                    >
                                        <stop offset="0%" stopColor="#622ba2" stopOpacity={0.2} />
                                        <stop
                                            offset="100%"
                                            stopColor="#622ba2"
                                            stopOpacity={0.01}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    vertical={false}
                                    stroke="#dacfe2"
                                    strokeDasharray="3 5"
                                />
                                <XAxis
                                    dataKey="label"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: "#655d6e", fontSize: 10 }}
                                    tickMargin={8}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: "#655d6e", fontSize: 10 }}
                                    width={28}
                                />
                                <Tooltip
                                    cursor={{ stroke: "#cbb2e5", strokeDasharray: "4 4" }}
                                    contentStyle={{
                                        backgroundColor: "#fffaf0",
                                        border: "1px solid #dacfe2",
                                        borderRadius: 16,
                                        color: "#29183e",
                                        boxShadow: "none",
                                    }}
                                    itemStyle={{ color: "#622ba2" }}
                                    labelStyle={{ color: "#29183e", fontWeight: 600 }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    name="Messages"
                                    stroke="#622ba2"
                                    strokeWidth={2.5}
                                    fill="url(#message-area-fill)"
                                    activeDot={{
                                        r: 5,
                                        fill: "#622ba2",
                                        stroke: "#fff",
                                        strokeWidth: 2,
                                    }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </article>

                <article className="rounded-2xl border border-line bg-white p-4 sm:p-5">
                    <div>
                        <h3 className="text-[14px] font-semibold text-ink">
                            Members by department
                        </h3>
                        <p className="mt-1 text-[11.5px] text-muted">
                            All member accounts, including unassigned
                        </p>
                    </div>
                    <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
                        <div
                            role="img"
                            aria-label={`Donut chart of ${people.length} members across ${departments.length} departments`}
                            className="relative size-52 shrink-0"
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={visibleDepartments}
                                        dataKey="count"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius="66%"
                                        outerRadius="92%"
                                        paddingAngle={2}
                                        stroke="#ffffff"
                                        strokeWidth={3}
                                        isAnimationActive={false}
                                    >
                                        {visibleDepartments.map((item, index) => (
                                            <Cell
                                                key={item.name}
                                                fill={chartColors[index % chartColors.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        trigger="hover"
                                        shared={false}
                                        wrapperStyle={{ zIndex: 20, pointerEvents: "none" }}
                                        content={({ active, payload }) => {
                                            const item = payload?.[0]?.payload as
                                                | { name: string; count: number }
                                                | undefined;
                                            if (!active || !item) return null;
                                            return (
                                                <div className="rounded-xl border border-line bg-cream-light px-3 py-2 text-[11px] text-plum">
                                                    <p className="font-semibold">{item.name}</p>
                                                    <p className="mt-0.5">
                                                        {item.count}{" "}
                                                        {item.count === 1 ? "member" : "members"}
                                                    </p>
                                                </div>
                                            );
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="pointer-events-none absolute inset-[35px] grid place-content-center rounded-full bg-white text-center">
                                <span className="text-[25px] leading-none font-semibold tracking-[-0.04em] text-ink">
                                    {people.length}
                                </span>
                                <span className="mt-1 text-[10px] text-muted">members</span>
                            </div>
                        </div>
                        <ul className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-1">
                            {visibleDepartments.map((item, index) => (
                                <li
                                    key={item.name}
                                    className="flex min-w-0 items-center gap-2 text-[11.5px]"
                                >
                                    <span
                                        className="size-2.5 shrink-0 rounded-full"
                                        style={{
                                            background: chartColors[index % chartColors.length],
                                        }}
                                    />
                                    <span className="min-w-0 flex-1 truncate text-muted">
                                        {item.name}
                                    </span>
                                    <span className="font-semibold tabular-nums text-plum">
                                        {item.count}
                                    </span>
                                </li>
                            ))}
                            {visibleDepartments.length === 0 && (
                                <li className="text-[12px] text-muted">
                                    No departments available.
                                </li>
                            )}
                        </ul>
                    </div>
                </article>
            </section>

            <section className="grid gap-4 xl:grid-cols-2">
                <article className="overflow-hidden rounded-2xl border border-line bg-white ">
                    <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
                        <div>
                            <h3 className="text-[14px] font-semibold text-ink">Department heads</h3>
                            <p className="mt-0.5 text-[11.5px] text-muted">
                                Leadership and account readiness
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onManageDepartmentsAction}
                            className="cursor-pointer text-[11.5px] font-semibold text-violet hover:underline"
                        >
                            Manage
                        </button>
                    </div>
                    {heads.length ? (
                        <ul className="divide-y divide-cream">
                            {heads.slice(0, 5).map((head) => (
                                <li
                                    key={head.id}
                                    className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5"
                                >
                                    <Avatar person={head} size="sm" />
                                    <div className="min-w-[120px] flex-1">
                                        <p className="truncate text-[12.5px] font-semibold text-ink">
                                            {head.name}
                                        </p>
                                        <p className="truncate text-[11px] text-muted">
                                            {head.department} · {head.role}
                                        </p>
                                    </div>
                                    <MemberSignals person={head} compact />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="px-5 py-6 text-[12px] text-muted">
                            No department heads are assigned.
                        </p>
                    )}
                </article>

                <article className="overflow-hidden rounded-2xl border border-line bg-white ">
                    <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
                        <div>
                            <h3 className="text-[14px] font-semibold text-ink">Dashboard access</h3>
                            <p className="mt-0.5 text-[11.5px] text-muted">
                                People who can administer Relay
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onManageMembersAction}
                            className="cursor-pointer text-[11.5px] font-semibold text-violet hover:underline"
                        >
                            Manage
                        </button>
                    </div>
                    {people.some((person) => person.isAdmin) ? (
                        <ul className="divide-y divide-cream">
                            {people
                                .filter((person) => person.isAdmin)
                                .slice(0, 5)
                                .map((admin) => (
                                    <li
                                        key={admin.id}
                                        className="flex items-center gap-3 px-4 py-3 sm:px-5"
                                    >
                                        <Avatar person={admin} size="sm" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[12.5px] font-semibold text-ink">
                                                {admin.name}
                                            </p>
                                            <p className="truncate text-[11px] text-muted">
                                                {admin.department} · {admin.role}
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-lilac px-2 py-1 text-[10px] font-semibold text-plum">
                                            Admin
                                        </span>
                                    </li>
                                ))}
                        </ul>
                    ) : (
                        <p className="px-5 py-6 text-[12px] text-muted">
                            No dashboard administrators are assigned.
                        </p>
                    )}
                </article>
            </section>
        </div>
    );
}
