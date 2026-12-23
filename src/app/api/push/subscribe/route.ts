import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pushSubscriptionSchema, pushUnsubscribeSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = pushSubscriptionSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid push subscription." },
            { status: 400 },
        );
    }

    const { endpoint, keys } = parsed.data;
    await prisma.pushSubscription.upsert({
        where: { endpoint },
        update: {
            userId: session.user.id,
            p256dh: keys.p256dh,
            auth: keys.auth,
            userAgent: request.headers.get("user-agent") ?? null,
        },
        create: {
            userId: session.user.id,
            endpoint,
            p256dh: keys.p256dh,
            auth: keys.auth,
            userAgent: request.headers.get("user-agent") ?? null,
        },
    });

    await prisma.user.update({
        where: { id: session.user.id },
        data: { notifications: true },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = pushUnsubscribeSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid request." },
            { status: 400 },
        );
    }

    await prisma.pushSubscription.deleteMany({
        where: { endpoint: parsed.data.endpoint, userId: session.user.id },
    });

    return NextResponse.json({ ok: true });
}
