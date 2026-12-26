"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppStateProvider";
import { authClient } from "@/lib/auth-client";
import { signUpSchema } from "@/lib/validation";
import type { AvatarTone } from "@/models/types";
import { authLink } from "./authClasses";
import AuthShell from "./AuthShell";
import SignUpForm, { type SignUpValues } from "./SignUpForm";

const tones: AvatarTone[] = ["lilac", "sand", "violet", "plum"];

export default function SignUpPage() {
    const router = useRouter();
    const { departments, people, loading } = useAppState();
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
        setError("");

        const parsed = signUpSchema.safeParse({
            name: values.name,
            email: values.email.trim().toLowerCase(),
            department: values.department,
            password: values.password,
        });
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Check your details.");
            return;
        }

        const dept = departments.find((d) => d.name === parsed.data.department);

        setSubmitting(true);
        try {
            const result = await authClient.signUp.email({
                name: parsed.data.name,
                email: parsed.data.email,
                password: parsed.data.password,
                departmentId: dept?.id,
                avatarColor: tones[people.length % tones.length],
                notifications: true,
                callbackURL: `${window.location.origin}/workspace`,
            });

            if (result.error) {
                setError(result.error.message ?? "Failed to create account.");
                return;
            }

            router.replace(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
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
                departmentsLoading={loading}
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
