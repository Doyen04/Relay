import { NextResponse, type NextRequest } from "next/server";
import { createDepartmentInDb, getDepartments } from "@/lib/db";
import { requireAdmin } from "@/lib/authorization";
import { adminCreateDepartmentSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    const denied = await requireAdmin(request);
    if (denied) return denied;

    const body = await request.json().catch(() => null);
    const parsed = adminCreateDepartmentSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid department data." },
            { status: 400 },
        );
    }

    try {
        const department = await createDepartmentInDb(parsed.data);
        return NextResponse.json(department, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to create department.";
        const code =
            typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
        const conflict = code === "P2002" || message.includes("already exists");
        return NextResponse.json({ error: message }, { status: conflict ? 409 : 400 });
    }
}

export async function GET() {
    try {
        const departments = await getDepartments();
        return NextResponse.json(departments);
    } catch (error) {
        console.error("Failed to fetch departments:", error);
        return NextResponse.json({ error: "Failed to load departments." }, { status: 500 });
    }
}
