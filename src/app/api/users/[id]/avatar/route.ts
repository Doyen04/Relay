import { get } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
import { getRequestSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    let userId: string | undefined;

    try {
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

        const requestedUserId = (await context.params).id;
        const user = await prisma.user.findUnique({
            where: { id: requestedUserId },
            select: { image: true },
        });
        if (!user?.image) {
            return NextResponse.json({ error: "Image not found." }, { status: 404 });
        }

        userId = requestedUserId;
        const avatarUrl = new URL(user.image);
        if (
            avatarUrl.protocol !== "https:" ||
            !avatarUrl.hostname.endsWith(".private.blob.vercel-storage.com") ||
            avatarUrl.username ||
            avatarUrl.password ||
            avatarUrl.search ||
            avatarUrl.hash
        ) {
            return NextResponse.json({ error: "Image not found." }, { status: 404 });
        }

        const blob = await get(user.image, { access: "private" });
        if (!blob || blob.statusCode !== 200) {
            return NextResponse.json({ error: "Image not found." }, { status: 404 });
        }

        return new Response(blob.stream, {
            headers: {
                "Content-Type": blob.blob.contentType || "application/octet-stream",
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("Private avatar download failed:", { userId, error });
        return NextResponse.json(
            { error: "We couldn't load that image. Please try again." },
            { status: 500 },
        );
    }
}
