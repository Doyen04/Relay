import { NextResponse, type NextRequest } from "next/server";
import { getMessages } from "@/lib/db";
import { getRequestSession } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    const session = await getRequestSession(request);
    if (!session) {
        return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
    }
    if (!session.user.emailVerified) {
        return NextResponse.json(
            { error: "Verify your email before continuing." },
            { status: 403 },
        );
    }

    try {
        const messages = await getMessages(session.user.id, session.user.isAdmin === true);
        return NextResponse.json(messages);
    } catch (error) {
        console.error("Failed to fetch messages:", error);
        return NextResponse.json({ error: "Failed to load messages." }, { status: 500 });
    }
}

export async function POST() {
    return NextResponse.json(
        { error: "Messages must be sent through the authenticated realtime connection." },
        { status: 410 },
    );
}
