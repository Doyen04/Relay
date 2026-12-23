import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        async sendResetPassword({ user, url }) {
            // Replace with your transactional email provider (e.g. Resend / Postmark).
            console.info(`[auth] Password reset link for ${user.email}: ${url}`);
        },
    },
    emailVerification: {
        sendOnSignUp: true,
        async sendVerificationEmail({ user, url }) {
            // Replace with your transactional email provider (e.g. Resend / Postmark).
            console.info(`[auth] Verification link for ${user.email}: ${url}`);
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
