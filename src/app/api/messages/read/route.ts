import { NextResponse, type NextRequest } from "next/server";
import { markMessagesReadInDb } from "@/lib/db";
import { getRequestSession } from "@/lib/authorization";
import { getMessagingIo } from "@/lib/socket-server";
import { markMessagesReadSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const session = await getRequestSession(request);
    if (!session) {
        return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = markMessagesReadSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid request." },
            { status: 400 },
        );
    }

    if (parsed.data.viewerId !== session.user.id) {
        return NextResponse.json(
            { error: "You can only update your own read receipts." },
            { status: 403 },
        );
    }

    try {
        const messages = await markMessagesReadInDb(parsed.data.messageIds, session.user.id);
        for (const message of messages) {
            getMessagingIo()
                ?.to([message.from, ...message.to.map((receipt) => receipt.id)])
                .emit("message:updated", message);
        }
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Failed to mark messages read:", error);
        return NextResponse.json({ error: "Failed to update read receipts." }, { status: 500 });
    }
}
