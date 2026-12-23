"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import type { AvatarTone } from "@/models/types";
import { authLink } from "./authClasses";
import AuthShell from "./AuthShell";
import SignUpForm, { type SignUpValues } from "./SignUpForm";

const tones: AvatarTone[] = ["lilac", "sand", "violet", "plum"];

export default function SignUpPage() {
    const router = useRouter();
    const { departments, people, createUser } = useAppState();
    const [values, setValues] = useState<SignUpValues>({
        name: "",
        email: "",
        department: "",
        password: "",
    });
    const [visible, setVisible] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function update(patch: Partial<SignUpValues>) {
        setError("");
        setValues((previous) => ({ ...previous, ...patch }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = values.name.trim();
        const email = values.email.trim().toLowerCase();
        if (!name) {
            setError("Enter your full name.");
            return;
        }
        if (!values.department) {
            setError("Select your department.");
            return;
        }
        if (values.password.length < 8) {
            setError("Use at least 8 characters.");
            return;
        }

        setSubmitting(true);
        try {
            await createUser({
                name,
                email,
                department: values.department,
                role: "Member",
                notifications: true,
                avatarColor: tones[people.length % tones.length],
            });
            router.push(`/verify-email?email=${encodeURIComponent(email)}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create account.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthShell
            footer={
                <>
                    Already have an account?{" "}
                    <Link href="/sign-in" className={authLink}>
                        Sign in
                    </Link>
                </>
            }
        >
            <SignUpForm
                departments={departments}
                values={values}
                onChange={update}
                visible={visible}
                onVisible={() => setVisible(!visible)}
                error={error}
                submitting={submitting}
                onSubmit={handleSubmit}
            />
        </AuthShell>
    );
}
