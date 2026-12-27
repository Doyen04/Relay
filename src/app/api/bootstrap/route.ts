import { NextResponse, type NextRequest } from "next/server";
import { getBootstrapData } from "@/lib/db";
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
        const data = await getBootstrapData(session.user.id, session.user.isAdmin === true);
        return NextResponse.json(data);
    } catch (error) {
        console.error("Failed to load bootstrap data:", error);
        return NextResponse.json({ error: "Failed to load workspace data." }, { status: 500 });
    }
}
