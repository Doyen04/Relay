import * as webPush from "web-push";
import { prisma } from "@/lib/prisma";

let vapidConfigured = false;

export function isPushConfigured(): boolean {
    return Boolean(
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
        process.env.VAPID_PRIVATE_KEY &&
        process.env.VAPID_SUBJECT,
    );
}

function ensureVapid(): boolean {
    if (!isPushConfigured()) return false;
    if (!vapidConfigured) {
        webPush.setVapidDetails(
            process.env.VAPID_SUBJECT!,
            process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
            process.env.VAPID_PRIVATE_KEY!,
        );
        vapidConfigured = true;
    }
    return true;
}

export type PushPayload = {
    title: string;
    body: string;
    url?: string;
    tag?: string;
};

export async function sendPushToUsers(userIds: string[], payload: PushPayload) {
    if (!ensureVapid() || userIds.length === 0) return;

    const subscriptions = await prisma.pushSubscription.findMany({
        where: {
            userId: { in: userIds },
            user: { notifications: true },
        },
    });

    if (subscriptions.length === 0) return;

    const encoded = JSON.stringify(payload);
    const expiredIds: string[] = [];

    await Promise.allSettled(
        subscriptions.map(async (sub) => {
            try {
                await webPush.sendNotification(
                    {
                        endpoint: sub.endpoint,
                        keys: { p256dh: sub.p256dh, auth: sub.auth },
                    },
                    encoded,
                );
            } catch (error) {
                const statusCode =
                    typeof error === "object" && error !== null && "statusCode" in error
                        ? (error as { statusCode?: number }).statusCode
                        : undefined;
                if (statusCode === 404 || statusCode === 410) {
                    expiredIds.push(sub.id);
                } else {
                    console.error("Failed to send push notification:", error);
                }
            }
        }),
    );

    if (expiredIds.length > 0) {
        await prisma.pushSubscription.deleteMany({
            where: { id: { in: expiredIds } },
        });
    }
}
