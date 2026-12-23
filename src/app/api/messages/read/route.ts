import { NextResponse, type NextRequest } from "next/server";
import { markMessagesReadInDb } from "@/lib/db";
import { markMessagesReadSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const body = await request.json().catch(() => null);
    const parsed = markMessagesReadSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid request." },
            { status: 400 },
        );
    }

    try {
        await markMessagesReadInDb(parsed.data.messageIds, parsed.data.viewerId);
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Failed to mark messages read:", error);
        return NextResponse.json({ error: "Failed to update read receipts." }, { status: 500 });
    }
}
