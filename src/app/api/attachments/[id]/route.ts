import { get } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
import { getRequestSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    let attachmentId: string | undefined;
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
        userId = session.user.id;
        attachmentId = (await context.params).id;

        const attachment = await prisma.messageAttachment.findFirst({
            where: {
                id: attachmentId,
                message: {
                    OR: [{ senderId: userId }, { recipients: { some: { recipientId: userId } } }],
                },
            },
            select: {
                name: true,
                size: true,
                mimeType: true,
                blobPathname: true,
            },
        });
        if (!attachment) {
            return NextResponse.json({ error: "File not found." }, { status: 404 });
        }

        const blob = await get(attachment.blobPathname, { access: "private" });
        if (!blob || blob.statusCode !== 200) {
            return NextResponse.json({ error: "File not found." }, { status: 404 });
        }

        const inlineImage =
            request.nextUrl.searchParams.get("inline") === "1" &&
            attachment.mimeType.startsWith("image/");
        const encodedName = encodeURIComponent(attachment.name).replace(
            /['()*]/g,
            (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
        );
        return new Response(blob.stream, {
            headers: {
                "Content-Type": attachment.mimeType || "application/octet-stream",
                "Content-Disposition": inlineImage
                    ? `inline; filename*=UTF-8''${encodedName}`
                    : `attachment; filename*=UTF-8''${encodedName}`,
                "Content-Length": String(attachment.size),
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("Private attachment download failed:", { attachmentId, userId, error });
        return NextResponse.json(
            { error: "We couldn't download that file. Please try again." },
            { status: 500 },
        );
    }
}
