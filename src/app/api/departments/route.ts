import { NextResponse } from "next/server";
import { getDepartments } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const departments = await getDepartments();
        return NextResponse.json(departments);
    } catch (error) {
        console.error("Failed to fetch departments:", error);
        return NextResponse.json({ error: "Failed to load departments." }, { status: 500 });
    }
}
