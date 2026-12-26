import { NextResponse, type NextRequest } from "next/server";
import { assignDepartmentHeadInDb } from "@/lib/db";
import { requireAdmin } from "@/lib/authorization";
import { assignDepartmentHeadSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const denied = await requireAdmin(request);
    if (denied) return denied;

    const body = await request.json().catch(() => null);
    const parsed = assignDepartmentHeadSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid request." },
            { status: 400 },
        );
    }

    try {
        const people = await assignDepartmentHeadInDb(parsed.data.department, parsed.data.userId);
        return NextResponse.json({ people });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Failed to assign department head.";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}
