import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export async function getRequestSession(request: NextRequest) {
    return auth.api.getSession({ headers: request.headers });
}

export async function requireAdmin(request: NextRequest) {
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
    if (!session.user.isAdmin) {
        return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
    }
    return null;
}
