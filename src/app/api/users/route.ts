import { NextResponse, type NextRequest } from "next/server";
import { createUserInDb, getPeople } from "@/lib/db";
import { requireAdmin } from "@/lib/authorization";
import { adminCreateUserSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    const denied = await requireAdmin(request);
    if (denied) return denied;

    try {
        const people = await getPeople();
        return NextResponse.json(people);
    } catch (error) {
        console.error("Failed to fetch users:", error);
        return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const denied = await requireAdmin(request);
    if (denied) return denied;

    const body = await request.json().catch(() => null);
    const parsed = adminCreateUserSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid user data." },
            { status: 400 },
        );
    }

    try {
        const user = await createUserInDb(parsed.data);
        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to create user.";
        const status = message.includes("already exists") ? 409 : 400;
        return NextResponse.json({ error: message }, { status });
    }
}
