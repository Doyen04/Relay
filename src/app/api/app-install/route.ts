import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
        return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
    }
    if (!session.user.emailVerified) {
        return NextResponse.json({ error: "Verify your email first." }, { status: 403 });
    }

    await prisma.user.updateMany({
        where: { id: session.user.id, webAppInstalledAt: null },
        data: { webAppInstalledAt: new Date() },
    });

    return NextResponse.json({ ok: true });
}
