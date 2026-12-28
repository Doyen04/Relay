import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import SignInPage from "@/components/auth/SignInPage";
import { auth } from "@/lib/auth";

export default async function Page() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session?.user.emailVerified) {
        redirect(session.user.isAdmin ? "/admin" : "/workspace");
    }

    return (
        <Suspense fallback={null}>
            <SignInPage />
        </Suspense>
    );
}
