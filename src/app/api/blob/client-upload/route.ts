import { handleUpload } from "@vercel/blob/client";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { BLOB_MAX_ATTACHMENT_BYTES, sanitizeFilename } from "@/lib/blob";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    let userId: string | undefined;

    try {
        const session = await auth.api.getSession({ headers: request.headers });
        if (!session) {
            return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
        }
        if (!session.user.emailVerified) {
            return NextResponse.json(
                { error: "Verify your email before continuing." },
                { status: 403 },
            );
        }
        const authenticatedUserId = session.user.id;
        userId = authenticatedUserId;

        const body = await request.json();
        const result = await handleUpload({
            request,
            body,
            onBeforeGenerateToken: async (pathname) => {
                const prefix = `attachments/${sanitizeFilename(authenticatedUserId)}/`;
                const relativePath = pathname.startsWith(prefix)
                    ? pathname.slice(prefix.length)
                    : "";
                if (
                    !relativePath ||
                    relativePath.includes("/") ||
                    relativePath.includes("\\") ||
                    !/^[a-z0-9._-]+$/.test(relativePath) ||
                    relativePath.length > 200
                ) {
                    throw new Error("Invalid attachment path.");
                }

                return {
                    maximumSizeInBytes: BLOB_MAX_ATTACHMENT_BYTES,
                    validUntil: Date.now() + 60 * 60 * 1000,
                    addRandomSuffix: true,
                };
            },
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error("Private client upload authorization failed:", { userId, error });
        return NextResponse.json(
            { error: "We couldn't upload that file. Please try again." },
            { status: 500 },
        );
    }
}
