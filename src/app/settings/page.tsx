"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import { useAppState } from "@/components/AppStateProvider";
import { routeFor } from "@/components/routes/routeFor";
import { authClient } from "@/lib/auth-client";
import { authErrorMessages } from "@/lib/auth-error-messages";
import { isAppleMobile } from "@/lib/browser";
import { getPwaInstallPrompt, clearPwaInstallPrompt } from "@/lib/pwa-install";
import { subscribeToWebPush, unsubscribeFromWebPush } from "@/lib/push-client";
import { updatePasswordSchema } from "@/lib/validation";
import type { AvatarTone } from "@/models/types";
import { field, iconButton, primary, secondary } from "@/styles/ui-classes";

const avatarTones: AvatarTone[] = ["lilac", "sand", "violet", "plum"];
const avatarSwatches: Record<AvatarTone, string> = {
    lilac: "bg-lilac",
    sand: "bg-sand",
    violet: "bg-violet",
    plum: "bg-plum",
};
const strengthLabels = ["", "Weak", "Fair", "Strong"];
const strengthColors = ["", "bg-danger", "bg-plum", "bg-violet"];
const compactAction =
    "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-plum transition-colors hover:bg-cream-light disabled:cursor-wait disabled:opacity-60";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <section
            id={id}
            className="scroll-mt-24 rounded-3xl border border-line bg-white p-5 sm:p-6"
        >
            <h2 className="mb-4 text-base font-bold">{title}</h2>
            {children}
        </section>
    );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-wide text-muted">{label}</span>
            {children}
        </label>
    );
}

export default function Page() {
    const router = useRouter();
    const { people, updateUser, user, sessionPending, loading, signOut } = useAppState();
    const person = people.find((p) => p.id === user);
    const [form, setForm] = useState(() => ({
        name: person?.name ?? "",
        email: person?.email ?? "",
        bio: person?.bio ?? "",
        avatarColor: person?.avatarColor ?? ("lilac" as AvatarTone),
        avatarImage: person?.avatarImage ?? "",
    }));
    const [saved, setSaved] = useState(false);
    const [avatarSaving, setAvatarSaving] = useState(false);
    const [avatarMessage, setAvatarMessage] = useState("");
    const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
    const [passwordMessage, setPasswordMessage] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [notificationSaving, setNotificationSaving] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState("");
    const [notificationPermission, setNotificationPermission] = useState<
        NotificationPermission | "unsupported"
    >(typeof window === "undefined" || !("Notification" in window) ? "unsupported" : "default");
    const [installAvailable, setInstallAvailable] = useState(false);
    const [appInstalled, setAppInstalled] = useState(false);
    const [appleMobile, setAppleMobile] = useState(false);
    const [installMessage, setInstallMessage] = useState("");
    const passwordStrength =
        passwords.next.length >= 12
            ? 3
            : passwords.next.length >= 8
              ? 2
              : passwords.next.length > 0
                ? 1
                : 0;

    useEffect(() => {
        if (person) {
            setForm({
                name: person.name,
                email: person.email ?? "",
                bio: person.bio ?? "",
                avatarColor: person.avatarColor ?? "lilac",
                avatarImage: person.avatarImage ?? "",
            });
        }
    }, [person]);

    useEffect(() => {
        const supportsPush =
            "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
        setNotificationPermission(supportsPush ? Notification.permission : "unsupported");
        setAppleMobile(isAppleMobile());
        setAppInstalled(
            window.matchMedia("(display-mode: standalone)").matches ||
                (navigator as Navigator & { standalone?: boolean }).standalone === true,
        );

        const syncInstallPrompt = () => setInstallAvailable(Boolean(getPwaInstallPrompt()));
        const markInstalled = () => {
            setAppInstalled(true);
            setInstallAvailable(false);
        };
        syncInstallPrompt();
        window.addEventListener("relay:pwa-install-change", syncInstallPrompt);
        window.addEventListener("relay:pwa-installed", markInstalled);
        return () => {
            window.removeEventListener("relay:pwa-install-change", syncInstallPrompt);
            window.removeEventListener("relay:pwa-installed", markInstalled);
        };
    }, []);

    useEffect(() => {
        if (sessionPending || loading) return;
        if (!user || !person) router.replace("/sign-in");
    }, [sessionPending, loading, user, person, router]);

    if (sessionPending || loading || !person) return null;
    const current = person;

    function readAvatar(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) return;
        setAvatarMessage("");
        const reader = new FileReader();
        reader.onload = () =>
            setForm((previous) => ({
                ...previous,
                avatarImage: typeof reader.result === "string" ? reader.result : "",
            }));
        reader.readAsDataURL(file);
    }

    async function saveProfile(event: FormEvent) {
        event.preventDefault();
        try {
            await updateUser(current.id, {
                name: form.name,
                email: form.email,
                bio: form.bio || null,
                avatarColor: form.avatarColor,
                avatarImage: form.avatarImage || null,
            });
            setSaved(true);
            window.setTimeout(() => setSaved(false), 2500);
        } catch (err) {
            console.error("Failed to save profile:", err);
        }
    }

    async function saveAvatar(event: FormEvent) {
        event.preventDefault();
        setAvatarSaving(true);
        setAvatarMessage("");
        try {
            await updateUser(current.id, {
                avatarColor: form.avatarColor,
                avatarImage: form.avatarImage || null,
            });
            setAvatarMessage("Avatar saved.");
        } catch {
            setAvatarMessage("Couldn’t save your avatar. Please try again.");
        } finally {
            setAvatarSaving(false);
        }
    }

    async function toggleNotifications() {
        setNotificationSaving(true);
        setNotificationMessage("");
        try {
            if (current.notifications && current.pushEnabled) {
                await updateUser(current.id, { notifications: false });
                await unsubscribeFromWebPush();
                setNotificationMessage("Notifications turned off.");
            } else {
                const outcome = await subscribeToWebPush();
                setNotificationPermission(
                    "Notification" in window ? Notification.permission : "unsupported",
                );
                if (outcome.status === "unsupported") {
                    setNotificationMessage("Push notifications aren’t supported in this browser.");
                } else if (outcome.status === "denied") {
                    setNotificationMessage(
                        "Notifications are blocked by your browser. Change the permission in browser settings, then try again.",
                    );
                } else if (outcome.status === "unconfigured") {
                    setNotificationMessage(
                        "Browser permission is allowed, but push delivery isn’t configured on this server.",
                    );
                } else {
                    await updateUser(current.id, { notifications: true });
                    setNotificationMessage("Notifications enabled.");
                }
            }
        } catch {
            setNotificationMessage("Couldn’t update notifications. Please try again.");
        } finally {
            setNotificationSaving(false);
        }
    }

    async function installApp() {
        const prompt = getPwaInstallPrompt();
        if (!prompt) {
            setInstallMessage(
                "This browser hasn’t offered an install prompt. Use its menu to install Relay, or open it from your apps if it’s already installed.",
            );
            return;
        }

        try {
            await prompt.prompt();
            const choice = await prompt.userChoice;
            clearPwaInstallPrompt();
            setInstallMessage(
                choice.outcome === "accepted"
                    ? "Relay is being installed."
                    : "Installation was dismissed.",
            );
        } catch {
            setInstallMessage("Couldn’t start installation. Try your browser menu instead.");
        }
    }

    async function savePassword(event: FormEvent) {
        event.preventDefault();
        const parsed = updatePasswordSchema.safeParse({
            currentPassword: passwords.current,
            newPassword: passwords.next,
            confirmPassword: passwords.confirm,
        });
        if (!parsed.success) {
            setPasswordMessage(parsed.error.issues[0]?.message ?? "Check your password.");
            return;
        }
        try {
            const result = await authClient.changePassword({
                currentPassword: parsed.data.currentPassword,
                newPassword: parsed.data.newPassword,
                revokeOtherSessions: true,
            });
            if (result.error) {
                setPasswordMessage(authErrorMessages.changePassword);
                return;
            }
            setPasswords({ current: "", next: "", confirm: "" });
            setPasswordMessage("Password updated.");
        } catch {
            setPasswordMessage(authErrorMessages.changePassword);
        }
    }

    async function exit() {
        await signOut();
        router.push("/sign-in");
    }

    return (
        <div className="min-h-dvh bg-cream text-ink">
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-white p-4 lg:flex">
                <div className="mb-6 flex items-center gap-3 px-2">
                    <span className="grid size-10 place-items-center rounded-xl bg-violet text-white">
                        <Icon name="layers" />
                    </span>
                    <span className="font-bold">Relay</span>
                </div>
                <nav className="flex flex-col gap-1 text-sm">
                    <a
                        href="#profile"
                        className="rounded-xl px-3 py-2 font-semibold hover:bg-lilac"
                    >
                        Profile
                    </a>
                    <a href="#avatar" className="rounded-xl px-3 py-2 font-semibold hover:bg-lilac">
                        Avatar
                    </a>
                    <a
                        href="#notifications"
                        className="rounded-xl px-3 py-2 font-semibold hover:bg-lilac"
                    >
                        Notifications
                    </a>
                    <a
                        href="#installation"
                        className="rounded-xl px-3 py-2 font-semibold hover:bg-lilac"
                    >
                        Install app
                    </a>
                    <a
                        href="#security"
                        className="rounded-xl px-3 py-2 font-semibold hover:bg-lilac"
                    >
                        Security
                    </a>
                </nav>
                <button className={`${secondary} mt-auto`} onClick={exit}>
                    <Icon name="logout" /> Sign out
                </button>
            </aside>

            <main className="min-w-0 lg:pl-60">
                <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
                    <button
                        aria-label="Back"
                        title="Back"
                        className={iconButton}
                        onClick={() => router.push(routeFor())}
                    >
                        <Icon name="back" />
                    </button>
                    <h1 className="text-lg font-bold">Settings</h1>
                    <div className="ml-auto flex items-center gap-2">
                        <Avatar person={person} size="sm" />
                        <span className="hidden text-sm font-semibold sm:block">{person.name}</span>
                        <button
                            type="button"
                            aria-label="Sign out"
                            title="Sign out"
                            onClick={exit}
                            className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet lg:hidden"
                        >
                            <Icon name="logout" size={17} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
                    <Section id="profile" title="Profile">
                        <form onSubmit={saveProfile} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Name">
                                    <input
                                        className={field}
                                        value={form.name}
                                        onChange={(event) =>
                                            setForm({ ...form, name: event.target.value })
                                        }
                                        required
                                    />
                                </Field>
                                <Field label="Email">
                                    <input
                                        type="email"
                                        className={field}
                                        value={form.email}
                                        onChange={(event) =>
                                            setForm({ ...form, email: event.target.value })
                                        }
                                        required
                                    />
                                </Field>
                            </div>
                            <Field label="About">
                                <textarea
                                    rows={3}
                                    className={`${field} py-3`}
                                    value={form.bio}
                                    onChange={(event) =>
                                        setForm({ ...form, bio: event.target.value })
                                    }
                                />
                            </Field>
                            <div className="flex items-center gap-3">
                                <button className={primary} type="submit">
                                    Save profile
                                </button>
                                {saved && (
                                    <span
                                        aria-live="polite"
                                        className="text-sm font-semibold text-muted"
                                    >
                                        Saved
                                    </span>
                                )}
                            </div>
                        </form>
                    </Section>

                    <Section id="avatar" title="Avatar">
                        <form onSubmit={saveAvatar}>
                            <div className="grid gap-6 sm:grid-cols-[9rem_1fr] sm:items-center">
                                <div className="mx-auto grid size-36 place-items-center rounded-3xl bg-gradient-to-br from-lilac to-sand sm:mx-0">
                                    <Avatar person={{ ...current, ...form }} size="lg" />
                                </div>
                                <div className="space-y-5">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wide text-muted">
                                            Color
                                        </span>
                                        <div className="mt-3 flex flex-wrap gap-3">
                                            {avatarTones.map((tone) => {
                                                const active =
                                                    form.avatarColor === tone && !form.avatarImage;
                                                return (
                                                    <button
                                                        key={tone}
                                                        type="button"
                                                        aria-label={`${tone} avatar`}
                                                        aria-pressed={active}
                                                        onClick={() => {
                                                            setForm({
                                                                ...form,
                                                                avatarColor: tone,
                                                                avatarImage: "",
                                                            });
                                                            setAvatarMessage("");
                                                        }}
                                                        className={`grid size-10 cursor-pointer place-items-center rounded-full border-2 transition-transform hover:scale-105 ${avatarSwatches[tone]} ${active ? "border-violet ring-2 ring-lilac" : "border-white ring-1 ring-line"}`}
                                                    >
                                                        {active && (
                                                            <span
                                                                className={
                                                                    tone === "lilac" ||
                                                                    tone === "sand"
                                                                        ? "text-ink"
                                                                        : "text-white"
                                                                }
                                                            >
                                                                <Icon name="check" size={16} />
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <label className={`${compactAction} cursor-pointer`}>
                                            <Icon name="clip" size={15} /> Upload photo
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="sr-only"
                                                onChange={readAvatar}
                                            />
                                        </label>
                                        {form.avatarImage && (
                                            <button
                                                type="button"
                                                className={compactAction}
                                                onClick={() => {
                                                    setForm({ ...form, avatarImage: "" });
                                                    setAvatarMessage("");
                                                }}
                                            >
                                                <Icon name="close" size={15} /> Remove photo
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
                                {avatarMessage && (
                                    <span
                                        aria-live="polite"
                                        className={`text-sm font-semibold ${avatarMessage.startsWith("Couldn’t") ? "text-danger" : "text-muted"}`}
                                    >
                                        {avatarMessage}
                                    </span>
                                )}
                                <button className={primary} type="submit" disabled={avatarSaving}>
                                    {avatarSaving ? "Saving…" : "Save avatar"}
                                </button>
                            </div>
                        </form>
                    </Section>

                    <Section id="notifications" title="Notifications">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lilac text-violet">
                                    <Icon name="bell" size={19} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold">Message notifications</p>
                                    <p className="mt-1 text-sm text-muted">
                                        {current.notifications && current.pushEnabled
                                            ? "Push notifications are enabled on this device."
                                            : "Get notified about new messages when Relay is in the background."}
                                    </p>
                                    <p className="mt-1 text-xs text-muted">
                                        Browser permission:{" "}
                                        {notificationPermission === "unsupported"
                                            ? "not supported"
                                            : notificationPermission === "default"
                                              ? "not requested"
                                              : notificationPermission}
                                    </p>
                                </div>
                            </div>
                            <button
                                className={compactAction}
                                type="button"
                                onClick={toggleNotifications}
                                disabled={notificationSaving}
                            >
                                {notificationSaving
                                    ? "Saving…"
                                    : current.notifications && current.pushEnabled
                                      ? "Turn off"
                                      : "Enable notifications"}
                            </button>
                        </div>
                        {appleMobile && !appInstalled && (
                            <p className="mt-4 rounded-xl bg-cream p-3 text-sm text-muted">
                                On iPhone or iPad, add Relay to your Home Screen to receive push
                                notifications.
                            </p>
                        )}
                        {notificationMessage && (
                            <p aria-live="polite" className="mt-3 text-sm font-medium text-muted">
                                {notificationMessage}
                            </p>
                        )}
                    </Section>

                    <Section id="installation" title="Install Relay">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lilac text-violet">
                                    <Icon name="download" size={19} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold">
                                        {appInstalled
                                            ? "Relay is running as an installed app"
                                            : "Installation status can’t be confirmed here"}
                                    </p>
                                    <p className="mt-1 text-sm text-muted">
                                        {appInstalled
                                            ? "You’re using Relay as an installed app."
                                            : appleMobile
                                              ? "Use Share → Add to Home Screen to install Relay, then open it from your Home Screen."
                                              : "Use your browser menu to install Relay, or open it from your app list if it’s already installed."}
                                    </p>
                                </div>
                            </div>
                            {!appleMobile && !appInstalled && (
                                <button
                                    className={`${compactAction} shrink-0 whitespace-nowrap`}
                                    type="button"
                                    onClick={installApp}
                                >
                                    <Icon name="download" size={15} />
                                    {installAvailable ? "Install app" : "Install options"}
                                </button>
                            )}
                        </div>
                        {installMessage && (
                            <p aria-live="polite" className="mt-3 text-sm font-medium text-muted">
                                {installMessage}
                            </p>
                        )}
                    </Section>

                    <Section id="security" title="Security">
                        <form onSubmit={savePassword} className="space-y-5">
                            <div className="flex items-center gap-3 rounded-2xl bg-cream p-4">
                                <span className="grid size-10 place-items-center rounded-xl bg-white text-violet">
                                    <Icon name="shield" />
                                </span>
                                <p className="text-sm font-bold">Update your password</p>
                                <button
                                    type="button"
                                    aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                                    onClick={() => setShowPasswords(!showPasswords)}
                                    className={`${iconButton} ml-auto bg-white`}
                                >
                                    <Icon name={showPasswords ? "eyeOff" : "eye"} size={18} />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <Field label="Current password">
                                    <input
                                        type={showPasswords ? "text" : "password"}
                                        autoComplete="current-password"
                                        className={field}
                                        value={passwords.current}
                                        onChange={(event) =>
                                            setPasswords({
                                                ...passwords,
                                                current: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </Field>
                                <Field label="New password">
                                    <input
                                        type={showPasswords ? "text" : "password"}
                                        autoComplete="new-password"
                                        className={field}
                                        value={passwords.next}
                                        onChange={(event) =>
                                            setPasswords({ ...passwords, next: event.target.value })
                                        }
                                        required
                                    />
                                </Field>
                                <Field label="Confirm password">
                                    <input
                                        type={showPasswords ? "text" : "password"}
                                        autoComplete="new-password"
                                        className={field}
                                        value={passwords.confirm}
                                        onChange={(event) =>
                                            setPasswords({
                                                ...passwords,
                                                confirm: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </Field>
                            </div>
                            {passwordStrength > 0 && (
                                <div className="space-y-2">
                                    <div className="flex gap-1.5">
                                        {[0, 1, 2].map((index) => (
                                            <span
                                                key={index}
                                                className={`h-1.5 flex-1 rounded-full ${index < passwordStrength ? strengthColors[passwordStrength] : "bg-line"}`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs font-semibold text-muted">
                                        {strengthLabels[passwordStrength]} password
                                    </span>
                                </div>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                                <span
                                    aria-live="polite"
                                    className={`text-sm font-semibold ${passwordMessage ? "text-muted" : "text-placeholder"}`}
                                >
                                    {passwordMessage || "Use 8 or more characters."}
                                </span>
                                <button className={primary} type="submit">
                                    Update password
                                </button>
                            </div>
                        </form>
                    </Section>

                    <button className={`${secondary} lg:!hidden`} onClick={exit}>
                        <Icon name="logout" /> Sign out
                    </button>
                </div>
            </main>
        </div>
    );
}
