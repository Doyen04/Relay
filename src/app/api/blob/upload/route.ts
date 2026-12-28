import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { uploadAttachment, uploadAvatar } from "@/lib/blob";
import { blobUploadKindSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    let userId: string | undefined;
    let kind: string | undefined;
    let fileSize: number | undefined;
    let fileType: string | undefined;

    try {
        const session = await auth.api.getSession({ headers: request.headers });
        if (!session) {
            return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
        }
        userId = session.user.id;

        const formData = await request.formData();
        const file = formData.get("file");
        const parsedKind = blobUploadKindSchema.safeParse(formData.get("kind") ?? undefined);
        if (!parsedKind.success || !(file instanceof File)) {
            return NextResponse.json(
                { error: "We couldn't upload that file. Please try again." },
                { status: 400 },
            );
        }

        kind = parsedKind.data;
        fileSize = file.size;
        fileType = file.type;
        const result =
            kind === "avatar"
                ? await uploadAvatar(userId, file)
                : await uploadAttachment(userId, file);

        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        console.error("Blob upload failed:", {
            userId,
            kind,
            fileSize,
            fileType,
            error,
        });
        return NextResponse.json(
            { error: "We couldn't upload that file. Please try again." },
            { status: 500 },
        );
    }
}
