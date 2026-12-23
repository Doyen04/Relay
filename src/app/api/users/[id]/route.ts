import { NextResponse, type NextRequest } from "next/server";
import { deleteUserInDb, markDeliveredForUserInDb, updateUserInDb } from "@/lib/db";
import { adminUpdateUserSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = adminUpdateUserSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid update data." },
            { status: 400 },
        );
    }

    try {
        const user = await updateUserInDb(id, parsed.data);
        if (parsed.data.online === true) {
            await markDeliveredForUserInDb(id);
        }
        return NextResponse.json(user);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to update user.";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    try {
        await deleteUserInDb(id);
        return NextResponse.json({ ok: true });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to delete user.";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}
