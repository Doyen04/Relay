import { NextResponse, type NextRequest } from "next/server";
import { getMessages } from "@/lib/db";
import { getRequestSession } from "@/lib/authorization";
import { deleteBlob } from "@/lib/blob";
import { prisma } from "@/lib/prisma";
import { createAuthorizedMessage } from "@/lib/message-service";
import { getMessagingIo } from "@/lib/socket-server";
import { mapMessage } from "@/lib/mappers";
import { editMessageSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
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

    try {
        const messages = await getMessages(session.user.id, session.user.isAdmin === true);
        return NextResponse.json(messages);
    } catch (error) {
        console.error("Failed to fetch messages:", error);
        return NextResponse.json({ error: "Failed to load messages." }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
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

    const body = await request.json().catch(() => null);
    const requestedIds = body?.messageIds;
    if (
        !Array.isArray(requestedIds) ||
        requestedIds.length === 0 ||
        requestedIds.length > 100 ||
        requestedIds.some((id: unknown) => typeof id !== "string" || id.length > 128)
    ) {
        return NextResponse.json(
            { error: "Select one or more messages to delete." },
            { status: 400 },
        );
    }

    const messageIds = [...new Set(requestedIds as string[])];
    try {
        const messages = await prisma.message.findMany({
            where: { id: { in: messageIds }, senderId: session.user.id },
            select: {
                id: true,
                recipients: { select: { recipientId: true } },
                attachments: { select: { blobPathname: true, blobUrl: true } },
            },
        });
        if (messages.length !== messageIds.length) {
            return NextResponse.json(
                { error: "One or more messages can't be deleted." },
                { status: 404 },
            );
        }

        await prisma.message.deleteMany({
            where: { id: { in: messageIds }, senderId: session.user.id },
        });

        const paths = [
            ...new Set(
                messages
                    .flatMap((message) =>
                        message.attachments
                            .filter((attachment) => attachment.blobUrl.startsWith("https://"))
                            .map((attachment) => attachment.blobPathname),
                    )
                    .filter(Boolean),
            ),
        ];
        if (paths.length) {
            const remainingAttachments = await prisma.messageAttachment.findMany({
                where: { blobPathname: { in: paths } },
                select: { blobPathname: true },
            });
            const stillUsed = new Set(
                remainingAttachments.map((attachment) => attachment.blobPathname),
            );
            await Promise.all(
                paths
                    .filter((pathname) => !stillUsed.has(pathname))
                    .map((pathname) =>
                        deleteBlob(pathname).catch((error) =>
                            console.error("Failed to clean up deleted message attachment:", {
                                pathname,
                                error,
                            }),
                        ),
                    ),
            );
        }

        const audience = [
            session.user.id,
            ...new Set(
                messages.flatMap((message) =>
                    message.recipients.map((receipt) => receipt.recipientId),
                ),
            ),
        ];
        getMessagingIo()?.to(audience).emit("message:deleted", { messageIds });
        return NextResponse.json({ messageIds });
    } catch (error) {
        console.error("Bulk message deletion failed:", { userId: session.user.id, error });
        return NextResponse.json(
            { error: "We couldn't delete those messages. Please try again." },
            { status: 500 },
        );
    }
}

export async function PATCH(request: NextRequest) {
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

    const parsed = editMessageSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Enter a message up to 5,000 characters." },
            { status: 400 },
        );
    }

    try {
        const existing = await prisma.message.findFirst({
            where: { id: parsed.data.messageId, senderId: session.user.id },
            select: {
                forwardedBody: true,
                attachments: { select: { id: true } },
            },
        });
        if (!existing) {
            return NextResponse.json({ error: "Message not found." }, { status: 404 });
        }
        if (!parsed.data.body && !existing.forwardedBody && !existing.attachments.length) {
            return NextResponse.json(
                { error: "A message needs text or an attachment." },
                { status: 400 },
            );
        }

        const updated = await prisma.message.updateMany({
            where: { id: parsed.data.messageId, senderId: session.user.id },
            data: { body: parsed.data.body, editedAt: new Date() },
        });
        if (updated.count !== 1) {
            return NextResponse.json({ error: "Message not found." }, { status: 404 });
        }

        const row = await prisma.message.findUnique({
            where: { id: parsed.data.messageId },
            include: { recipients: true, attachments: true },
        });
        if (!row) {
            return NextResponse.json({ error: "Message not found." }, { status: 404 });
        }

        const message = mapMessage(row);
        getMessagingIo()
            ?.to([message.from, ...message.to.map((receipt) => receipt.id)])
            .emit("message:updated", message);
        return NextResponse.json(message);
    } catch (error) {
        console.error("Message edit failed:", { userId: session.user.id, error });
        return NextResponse.json(
            { error: "We couldn't save that edit. Please try again." },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json().catch(() => null);
    try {
        const { message, created } = await createAuthorizedMessage(session.user.id, body);
        if (created) {
            getMessagingIo()
                ?.to([message.from, ...message.to.map((receipt) => receipt.id)])
                .emit("message:created", message);
        }
        return NextResponse.json(message, { status: created ? 201 : 200 });
    } catch (error) {
        console.error("Message persistence failed:", error);
        return NextResponse.json(
            { error: "We couldn’t send your message. Please try again." },
            { status: 500 },
        );
    }
}
