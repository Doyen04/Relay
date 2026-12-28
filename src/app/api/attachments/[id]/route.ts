import { get } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
import { getRequestSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function normalizeByteRange(value: string | null, size: number) {
    if (!value) return { range: undefined, invalid: false };
    const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
    if (!match || (!match[1] && !match[2])) return { range: undefined, invalid: true };

    let start: number;
    let end: number;
    if (!match[1]) {
        const suffixLength = Number(match[2]);
        if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
            return { range: undefined, invalid: true };
        }
        start = Math.max(0, size - suffixLength);
        end = size - 1;
    } else {
        start = Number(match[1]);
        end = match[2] ? Number(match[2]) : size - 1;
        if (
            !Number.isSafeInteger(start) ||
            !Number.isSafeInteger(end) ||
            start >= size ||
            end < start
        ) {
            return { range: undefined, invalid: true };
        }
        end = Math.min(end, size - 1);
    }

    return { range: `bytes=${start}-${end}`, invalid: false };
}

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

        const requestedRange = normalizeByteRange(request.headers.get("range"), attachment.size);
        if (requestedRange.invalid) {
            return new Response(null, {
                status: 416,
                headers: {
                    "Accept-Ranges": "bytes",
                    "Content-Range": `bytes */${attachment.size}`,
                },
            });
        }

        const upstreamHeaders = new Headers();
        if (requestedRange.range) upstreamHeaders.set("Range", requestedRange.range);
        const ifRange = request.headers.get("if-range");
        if (ifRange) upstreamHeaders.set("If-Range", ifRange);
        const blob = await get(attachment.blobPathname, {
            access: "private",
            headers: upstreamHeaders,
        });
        if (!blob || blob.statusCode !== 200) {
            return NextResponse.json({ error: "File not found." }, { status: 404 });
        }

        const contentRange = blob.headers.get("content-range");
        const responseStatus = contentRange ? 206 : 200;
        const inlineImage =
            request.nextUrl.searchParams.get("inline") === "1" &&
            attachment.mimeType.startsWith("image/");
        const encodedName = encodeURIComponent(attachment.name).replace(
            /['()*]/g,
            (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
        );
        const headers = new Headers({
            "Content-Type": attachment.mimeType || "application/octet-stream",
            "Content-Disposition": inlineImage
                ? `inline; filename*=UTF-8''${encodedName}`
                : `attachment; filename*=UTF-8''${encodedName}`,
            "Content-Length": blob.headers.get("content-length") || String(attachment.size),
            "Accept-Ranges": blob.headers.get("accept-ranges") || "bytes",
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        });
        if (contentRange) headers.set("Content-Range", contentRange);
        const etag = blob.headers.get("etag");
        if (etag) headers.set("ETag", etag);
        return new Response(blob.stream, { status: responseStatus, headers });
    } catch (error) {
        console.error("Private attachment download failed:", { attachmentId, userId, error });
        return NextResponse.json(
            { error: "We couldn't download that file. Please try again." },
            { status: 500 },
        );
    }
}
