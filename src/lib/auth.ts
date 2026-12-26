import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

async function deliverVerificationEmail(to: string, url: string) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;

    if (!apiKey || !from) {
        if (process.env.NODE_ENV === "production") {
            throw new Error(
                "Configure RESEND_API_KEY and RESEND_FROM_EMAIL to send verification emails.",
            );
        }
        console.info(`[auth] Verification link for ${to}: ${url}`);
        return;
    }

    const safeUrl = url.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from,
            to: [to],
            subject: "Verify your church account",
            text: `Confirm your email address to activate your account: ${url}`,
            html: `<p>Confirm your email address to activate your account.</p><p><a href="${safeUrl}">Verify email address</a></p>`,
        }),
    });

    if (!response.ok) {
        throw new Error(`Verification email delivery failed (${response.status}).`);
    }
}

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        requireEmailVerification: true,
        minPasswordLength: 8,
        async sendResetPassword({ user, url }) {
            // Replace with your transactional email provider (e.g. Resend / Postmark).
            console.info(`[auth] Password reset link for ${user.email}: ${url}`);
        },
    },
    emailVerification: {
        sendOnSignUp: true,
        sendOnSignIn: true,
        autoSignInAfterVerification: true,
        async sendVerificationEmail({ user, url }) {
            await deliverVerificationEmail(user.email, url);
        },
    },
    user: {
        additionalFields: {
            title: {
                type: "string",
                required: false,
            },
            bio: {
                type: "string",
                required: false,
            },
            departmentId: {
                type: "string",
                required: false,
            },
            role: {
                type: "string",
                required: false,
                defaultValue: "MEMBER",
                input: false,
            },
            isAdmin: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false,
            },
            notifications: {
                type: "boolean",
                required: false,
                defaultValue: true,
            },
            online: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false,
            },
            avatarColor: {
                type: "string",
                required: false,
                defaultValue: "lilac",
            },
            avatarBlobPathname: {
                type: "string",
                required: false,
                input: false,
            },
        },
    },
    plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
