"use client";

import type { Person } from "@/models/types";

type Props = {
    person: Person;
    compact?: boolean;
};

export default function MemberSignals({ person, compact = false }: Props) {
    const signals = [
        {
            label: person.emailVerified ? "Verified" : "Unverified",
            detail: person.emailVerified ? "Email verified" : "Email not verified",
            active: person.emailVerified,
            pending: !person.emailVerified,
        },
        {
            label: person.webAppInstalled ? "App installed" : "App not detected",
            detail: person.webAppInstalled
                ? "Web app installation detected"
                : "No web app installation detected",
            active: person.webAppInstalled,
            pending: false,
        },
        {
            label: person.notifications ? "Alerts on" : "Alerts off",
            detail: person.notifications ? "Notifications enabled" : "Notifications disabled",
            active: person.notifications,
            pending: !person.notifications,
        },
        {
            label: person.pushEnabled ? "Push ready" : "No push",
            detail: person.pushEnabled ? "Push subscription active" : "No active push subscription",
            active: person.pushEnabled,
            pending: false,
        },
    ];

    return (
        <div
            aria-label={`${person.name} account status`}
            className={`flex flex-wrap gap-1.5 ${compact ? "max-w-[340px]" : ""}`}
        >
            {signals.map((signal) => (
                <span
                    key={signal.detail}
                    title={signal.detail}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10.5px] leading-none font-medium whitespace-nowrap ${
                        signal.active
                            ? "border-lilac-line bg-lilac text-plum"
                            : signal.pending
                              ? "border-sand bg-cream text-plum"
                              : "border-line bg-cream-light text-muted"
                    }`}
                >
                    <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${signal.active ? "bg-violet" : signal.pending ? "bg-sand" : "bg-placeholder"}`}
                    />
                    {signal.label}
                </span>
            ))}
        </div>
    );
}

