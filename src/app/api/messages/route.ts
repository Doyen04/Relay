import { NextResponse, type NextRequest } from "next/server";
import { getMessages } from "@/lib/db";
import { getRequestSession } from "@/lib/authorization";
import { createAuthorizedMessage } from "@/lib/message-service";
import { getMessagingIo } from "@/lib/socket-server";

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

export async function POST(request: NextRequest) {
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

    const body = await request.json().catch(() => null);
    try {
        const { message, created } = await createAuthorizedMessage(session.user.id, body);
        if (created) {
            getMessagingIo()
                ?.to([message.from, ...message.to.map((receipt) => receipt.id)])
                .emit("message:created", message);
        }
        return NextResponse.json(message, { status: created ? 201 : 200 });
    } catch (error) {
        console.error("Message persistence failed:", error);
        return NextResponse.json(
            { error: "We couldn’t send your message. Please try again." },
            { status: 500 },
        );
    }
}
