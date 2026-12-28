import { createMessageInDb, getDepartments, getPeople } from "@/lib/db";
import { getBlobInfo, sanitizeFilename } from "@/lib/blob";
import { prisma } from "@/lib/prisma";
import { sendPushToUsers } from "@/lib/push";
import { canSend } from "@/models/permissions";
import { createMessageSchema, type CreateMessageInput } from "@/lib/validation";
import type { Message } from "@/models/types";

export async function createAuthorizedMessage(userId: string, input: unknown) {
    const parsed = createMessageSchema.safeParse(input);
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Invalid message data.");
    }

    const message = parsed.data as CreateMessageInput;
    if (message.senderId !== userId) throw new Error("Sender does not match the signed-in user.");
    if (new Set(message.recipientIds).size !== message.recipientIds.length) {
        throw new Error("Remove duplicate recipients before sending.");
    }

    const [people, departments] = await Promise.all([getPeople(), getDepartments()]);
    const sender = people.find((person) => person.id === userId);
    if (!sender) throw new Error("Sender account was not found.");
    const recipients = message.recipientIds.map((id) => people.find((person) => person.id === id));
    if (recipients.some((person) => !person)) throw new Error("A recipient account was not found.");
    if (!recipients.every((person) => canSend(sender, person!, departments))) {
        throw new Error("This message breaks your organisation’s messaging rules.");
    }

    await validateAttachmentReferences(userId, message);
    const result = await createMessageInDb(message);
    if (result.created) {
        dispatchPush(result.message).catch((error) =>
            console.error("Push dispatch failed:", error),
        );
    }
    return result;
}

async function validateAttachmentReferences(userId: string, message: CreateMessageInput) {
    for (const file of message.files ?? []) {
        if (!file.url || !file.pathname || file.url.startsWith("data:")) {
            throw new Error("Attachments must be uploaded before sending.");
        }
        const url = new URL(file.url);
        const urlPathname = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        if (
            url.protocol !== "https:" ||
            !url.hostname.endsWith(".public.blob.vercel-storage.com") ||
            url.username ||
            url.password ||
            url.search ||
            url.hash ||
            urlPathname !== file.pathname ||
            file.pathname.split("/").includes("..")
        ) {
            throw new Error("Attachment URL is invalid.");
        }

        if (file.id) {
            const existing = await prisma.messageAttachment.findFirst({
                where: {
                    id: file.id,
                    blobUrl: file.url,
                    blobPathname: file.pathname,
                    message: {
                        OR: [
                            { senderId: userId },
                            { recipients: { some: { recipientId: userId } } },
                        ],
                    },
                },
                select: { id: true },
            });
            if (!existing)
                throw new Error("You can only forward attachments from messages you can access.");
            continue;
        }

        const ownerPrefix = `attachments/${sanitizeFilename(userId)}/`;
        if (!file.pathname.startsWith(ownerPrefix)) {
            throw new Error("Attachment was not uploaded by your account.");
        }
        const blob = await getBlobInfo(file.url);
        if (blob.pathname !== file.pathname || blob.size !== file.size) {
            throw new Error("Uploaded attachment details do not match.");
        }
    }
}

async function dispatchPush(message: Message) {
    const sender = await prisma.user.findUnique({
        where: { id: message.from },
        select: { name: true },
    });
    const recipientIds = message.to.map((receipt) => receipt.id);
    const preview =
        message.body.trim() ||
        (message.files.length ? `Sent ${message.files.length} attachment(s)` : "New message");
    await sendPushToUsers(recipientIds, {
        title: sender ? `${sender.name} · Relay` : "New Relay message",
        body: preview.slice(0, 140),
        url: "/workspace",
        tag: `relay-${message.id}`,
    });
}
