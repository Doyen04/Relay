import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { uploadAttachment, uploadAvatar } from "@/lib/blob";
import { blobUploadKindSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: request.headers,
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const parsedKind = blobUploadKindSchema.safeParse(formData.get("kind") ?? undefined);

    if (!parsedKind.success) {
        return NextResponse.json({ error: "Invalid upload kind." }, { status: 400 });
    }

    if (!(file instanceof File)) {
        return NextResponse.json({ error: "Missing file field." }, { status: 400 });
    }

    try {
        const result =
            parsedKind.data === "avatar"
                ? await uploadAvatar(session.user.id, file)
                : await uploadAttachment(session.user.id, file);

        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        const status = message.includes("not configured") ? 500 : 400;
        return NextResponse.json({ error: message }, { status });
    }
}
