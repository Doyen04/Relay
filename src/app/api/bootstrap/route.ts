import { NextResponse } from "next/server";
import { getBootstrapData } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const data = await getBootstrapData();
        return NextResponse.json(data);
    } catch (error) {
        console.error("Failed to load bootstrap data:", error);
        return NextResponse.json({ error: "Failed to load workspace data." }, { status: 500 });
    }
}
