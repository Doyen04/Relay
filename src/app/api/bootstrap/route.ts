import { NextResponse, type NextRequest } from "next/server";
import { getBootstrapData, getDepartments } from "@/lib/db";
import { getRequestSession } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    try {
        const session = await getRequestSession(request);
        if (!session || !session.user.emailVerified) {
            const departments = await getDepartments();
            return NextResponse.json({ departments, people: [], messages: [] });
        }

        const data = await getBootstrapData(session.user.id, session.user.isAdmin === true);
        return NextResponse.json(data);
    } catch (error) {
        console.error("Failed to load bootstrap data:", error);
        return NextResponse.json({ error: "Failed to load workspace data." }, { status: 500 });
    }
}
