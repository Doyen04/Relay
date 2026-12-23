import { NextResponse, type NextRequest } from "next/server";
import { createMessageInDb, getMessages } from "@/lib/db";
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
        return NextResponse.json(message, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to send message.";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}
