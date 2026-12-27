import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";
import {
    sendPasswordResetEmail as deliverPasswordResetEmail,
    sendVerificationEmail as deliverVerificationEmail,
} from "@/lib/auth-email";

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
            await deliverPasswordResetEmail(user.email, url);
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
