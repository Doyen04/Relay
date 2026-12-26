import { NextResponse, type NextRequest } from "next/server";
import { deleteUserInDb, markDeliveredForUserInDb, updateUserInDb } from "@/lib/db";
import { getRequestSession, requireAdmin } from "@/lib/authorization";
import { adminUpdateUserSchema, selfUpdateUserSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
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

    const isAdmin = session.user.isAdmin;
    if (!isAdmin && session.user.id !== id) {
        return NextResponse.json(
            { error: "You can only update your own profile." },
            { status: 403 },
        );
    }

    const body = await request.json().catch(() => null);
    if (
        !isAdmin &&
        typeof body?.email === "string" &&
        body.email.trim().toLowerCase() !== session.user.email.toLowerCase()
    ) {
        return NextResponse.json(
            { error: "Email changes must be confirmed through email verification." },
            { status: 400 },
        );
    }
    const parsed = (isAdmin ? adminUpdateUserSchema : selfUpdateUserSchema).safeParse(body);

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

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const denied = await requireAdmin(request);
    if (denied) return denied;

    const { id } = await context.params;
    try {
        await deleteUserInDb(id);
        return NextResponse.json({ ok: true });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to delete user.";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}
