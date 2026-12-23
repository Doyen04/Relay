import { NextResponse, type NextRequest } from "next/server";
import { createMessageInDb, getMessages } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { sendPushToUsers } from "@/lib/push";
import { createMessageSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const messages = await getMessages();
        return NextResponse.json(messages);
    } catch (error) {
        console.error("Failed to fetch messages:", error);
        return NextResponse.json({ error: "Failed to load messages." }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const body = await request.json().catch(() => null);
    const parsed = createMessageSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid message data." },
            { status: 400 },
        );
    }

    try {
        const message = await createMessageInDb(parsed.data);

        // Fire-and-forget Web Push notification to recipients.
        void (async () => {
            const sender = await prisma.user.findUnique({
                where: { id: parsed.data.senderId },
                select: { name: true },
            });
            const preview =
                parsed.data.body.trim() ||
                (parsed.data.files?.length
                    ? `Sent ${parsed.data.files.length} attachment(s)`
                    : "New message");

            await sendPushToUsers(parsed.data.recipientIds, {
                title: sender ? `${sender.name} · Relay` : "New Relay message",
                body: preview.slice(0, 140),
                url: "/workspace",
                tag: `relay-${message.id}`,
            });
        })().catch((err) => console.error("Push dispatch failed:", err));

        return NextResponse.json(message, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to send message.";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}
