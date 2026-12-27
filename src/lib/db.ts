import { ROLE_TO_DB, mapDepartments, mapMessage, mapPerson, toDbAvatarTone } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { AvatarTone, Department, Message, Person, Role } from "@/models/types";

const defaultDepartments = [
    { id: "executive", name: "Church Administration", parentId: null },
    { id: "it", name: "IT", parentId: "executive" },
    { id: "music", name: "Music", parentId: "executive" },
    { id: "operations", name: "Operations", parentId: "executive" },
    { id: "logistics", name: "Logistics", parentId: "operations" },
    { id: "people", name: "People", parentId: "executive" },
];

async function ensureDefaultDepartments() {
    if ((await prisma.department.count()) > 0) return;

    for (const department of defaultDepartments) {
        await prisma.department.upsert({
            where: { id: department.id },
            update: {},
            create: department,
        });
    }
}

export async function getDepartments(): Promise<Department[]> {
    await ensureDefaultDepartments();
    const rows = await prisma.department.findMany({
        orderBy: { name: "asc" },
    });
    return mapDepartments(rows);
}

export async function getPeople(): Promise<Person[]> {
    const rows = await prisma.user.findMany({
        include: {
            department: true,
            pushSubscriptions: { select: { id: true } },
        },
        orderBy: { name: "asc" },
    });
    return rows.map(mapPerson);
}

export async function getMessages(userId?: string, includeAll = false): Promise<Message[]> {
    const rows = await prisma.message.findMany({
        where:
            userId && !includeAll
                ? { OR: [{ senderId: userId }, { recipients: { some: { recipientId: userId } } }] }
                : undefined,
        include: {
            recipients: true,
            attachments: true,
        },
        orderBy: { createdAt: "asc" },
    });
    return rows.map(mapMessage);
}

export async function getBootstrapData(userId: string, includeAllMessages = false) {
    const [departments, people, messages] = await Promise.all([
        getDepartments(),
        getPeople(),
        getMessages(userId, includeAllMessages),
    ]);
    return { departments, people, messages };
}

export async function createDepartmentInDb(input: { name: string; parent?: string }) {
    const name = input.name.trim();
    const duplicate = await prisma.department.findFirst({
        where: { name: { equals: name, mode: "insensitive" } },
        select: { id: true },
    });
    if (duplicate) {
        throw new Error("A department with this name already exists.");
    }

    const parentId = input.parent ? await resolveDepartmentId(input.parent) : null;
    const created = await prisma.department.create({
        data: { name, parentId },
    });
    const departments = await getDepartments();
    return departments.find((department) => department.id === created.id)!;
}

export async function resolveDepartmentId(departmentNameOrId: string): Promise<string> {
    const row = await prisma.department.findFirst({
        where: {
            OR: [{ id: departmentNameOrId }, { name: departmentNameOrId }],
        },
        select: { id: true },
    });
    if (!row) {
        throw new Error(`Department "${departmentNameOrId}" not found.`);
    }
    return row.id;
}

export async function assignDepartmentHeadInDb(departmentName: string, userId: string) {
    const department = await prisma.department.findUnique({
        where: { name: departmentName },
    });
    if (!department) {
        throw new Error(`Department "${departmentName}" not found.`);
    }

    const nextRole = department.parentId === null ? "TOP_HEAD" : "DEPARTMENT_HEAD";

    await prisma.$transaction(async (tx) => {
        await tx.user.updateMany({
            where: {
                departmentId: department.id,
                role: { in: ["TOP_HEAD", "DEPARTMENT_HEAD"] },
                NOT: { id: userId },
            },
            data: { role: "MEMBER" },
        });

        await tx.user.update({
            where: { id: userId },
            data: { role: nextRole, departmentId: department.id },
        });
    });

    return getPeople();
}

export async function createUserInDb(input: {
    name: string;
    email: string;
    title?: string;
    bio?: string;
    department: string;
    role?: Role;
    notifications?: boolean;
    avatarColor?: AvatarTone;
    avatarImage?: string;
}) {
    const departmentId = await resolveDepartmentId(input.department);
    const email = input.email.trim().toLowerCase();
    const baseId = email.split("@")[0].replace(/[^a-z0-9]/g, "") || "user";

    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
        throw new Error("An account with this email already exists.");
    }

    let id = baseId;
    let suffix = 2;
    while (await prisma.user.findUnique({ where: { id }, select: { id: true } })) {
        id = `${baseId}${suffix++}`;
    }

    const created = await prisma.user.create({
        data: {
            id,
            name: input.name.trim(),
            email,
            title: input.title?.trim() || null,
            bio: input.bio?.trim() || null,
            departmentId,
            role: input.role ? ROLE_TO_DB[input.role] : "MEMBER",
            notifications: input.notifications ?? true,
            online: false,
            avatarColor: toDbAvatarTone(input.avatarColor),
            image: input.avatarImage || null,
        },
        include: {
            department: true,
            pushSubscriptions: { select: { id: true } },
        },
    });

    return mapPerson(created);
}

export async function updateUserInDb(
    id: string,
    input: {
        name?: string;
        email?: string;
        title?: string | null;
        bio?: string | null;
        department?: string;
        role?: Role;
        isAdmin?: boolean;
        notifications?: boolean;
        online?: boolean;
        avatarColor?: AvatarTone;
        avatarImage?: string | null;
    },
) {
    const departmentId = input.department ? await resolveDepartmentId(input.department) : undefined;

    const updated = await prisma.user.update({
        where: { id },
        data: {
            ...(input.name !== undefined ? { name: input.name.trim() } : {}),
            ...(input.email !== undefined ? { email: input.email.trim().toLowerCase() } : {}),
            ...(input.title !== undefined ? { title: input.title?.trim() || null } : {}),
            ...(input.bio !== undefined ? { bio: input.bio?.trim() || null } : {}),
            ...(departmentId !== undefined ? { departmentId } : {}),
            ...(input.role !== undefined ? { role: ROLE_TO_DB[input.role] } : {}),
            ...(input.isAdmin !== undefined ? { isAdmin: input.isAdmin } : {}),
            ...(input.notifications !== undefined ? { notifications: input.notifications } : {}),
            ...(input.online !== undefined ? { online: input.online, lastSeenAt: new Date() } : {}),
            ...(input.avatarColor !== undefined
                ? { avatarColor: toDbAvatarTone(input.avatarColor) }
                : {}),
            ...(input.avatarImage !== undefined ? { image: input.avatarImage || null } : {}),
        },
        include: {
            department: true,
            pushSubscriptions: { select: { id: true } },
        },
    });

    return mapPerson(updated);
}

export async function deleteUserInDb(id: string) {
    await prisma.user.delete({ where: { id } });
}

export async function createMessageInDb(input: {
    id: string;
    senderId: string;
    recipientIds: string[];
    body: string;
    forwardedFromUserId?: string;
    forwardedBody?: string;
    files?: Array<{
        id?: string;
        name: string;
        size: number;
        type: string;
        url?: string;
        pathname?: string;
    }>;
}): Promise<{ message: Message; created: boolean }> {
    const include = { recipients: true, attachments: true } as const;
    const existing = await prisma.message.findUnique({ where: { id: input.id }, include });
    if (existing) {
        assertSameMessage(existing, input);
        return { message: mapMessage(existing), created: false };
    }

    const onlineRecipients = await prisma.user.findMany({
        where: { id: { in: input.recipientIds }, online: true },
        select: { id: true },
    });
    const onlineSet = new Set(onlineRecipients.map((user) => user.id));
    const now = new Date();

    try {
        const created = await prisma.message.create({
            data: {
                id: input.id,
                senderId: input.senderId,
                body: input.body,
                forwardedFromUserId: input.forwardedFromUserId ?? null,
                forwardedBody: input.forwardedBody ?? null,
                recipients: {
                    create: input.recipientIds.map((recipientId) => ({
                        recipientId,
                        deliveredAt: onlineSet.has(recipientId) ? now : null,
                    })),
                },
                ...(input.files?.length
                    ? {
                          attachments: {
                              create: input.files.map((file) => ({
                                  name: file.name,
                                  size: file.size,
                                  mimeType: file.type || "application/octet-stream",
                                  blobUrl: file.url ?? "",
                                  blobPathname: file.pathname ?? file.name,
                                  uploadedById: input.senderId,
                              })),
                          },
                      }
                    : {}),
            },
            include,
        });
        return { message: mapMessage(created), created: true };
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            const raced = await prisma.message.findUnique({ where: { id: input.id }, include });
            if (raced) {
                assertSameMessage(raced, input);
                return { message: mapMessage(raced), created: false };
            }
        }
        throw error;
    }
}

function assertSameMessage(
    existing: {
        senderId: string;
        body: string;
        forwardedFromUserId: string | null;
        forwardedBody: string | null;
        recipients: Array<{ recipientId: string }>;
        attachments: Array<{
            name: string;
            size: number;
            mimeType: string;
            blobUrl: string;
            blobPathname: string;
        }>;
    },
    input: {
        senderId: string;
        recipientIds: string[];
        body: string;
        forwardedFromUserId?: string;
        forwardedBody?: string;
        files?: Array<{
            name: string;
            size: number;
            type: string;
            url?: string;
            pathname?: string;
        }>;
    },
) {
    const existingRecipients = existing.recipients.map((recipient) => recipient.recipientId).sort();
    const requestedRecipients = [...input.recipientIds].sort();
    const existingFiles = existing.attachments
        .map((file) => [file.name, file.size, file.mimeType, file.blobUrl, file.blobPathname])
        .sort((a, b) => a.join("\0").localeCompare(b.join("\0")));
    const requestedFiles = (input.files ?? [])
        .map((file) => [
            file.name,
            file.size,
            file.type,
            file.url ?? "",
            file.pathname ?? file.name,
        ])
        .sort((a, b) => a.join("\0").localeCompare(b.join("\0")));
    if (
        existing.senderId !== input.senderId ||
        existing.body !== input.body ||
        existing.forwardedFromUserId !== (input.forwardedFromUserId ?? null) ||
        existing.forwardedBody !== (input.forwardedBody ?? null) ||
        existingRecipients.length !== requestedRecipients.length ||
        existingRecipients.some((id, index) => id !== requestedRecipients[index]) ||
        JSON.stringify(existingFiles) !== JSON.stringify(requestedFiles)
    ) {
        throw new Error("This message ID is already used by a different message.");
    }
}

export async function markMessagesReadInDb(
    messageIds: string[],
    viewerId: string,
): Promise<Message[]> {
    if (messageIds.length === 0) return [];
    const now = new Date();

    await prisma.$transaction([
        prisma.messageRecipient.updateMany({
            where: {
                messageId: { in: messageIds },
                recipientId: viewerId,
                deliveredAt: null,
            },
            data: { deliveredAt: now },
        }),
        prisma.messageRecipient.updateMany({
            where: {
                messageId: { in: messageIds },
                recipientId: viewerId,
                readAt: null,
            },
            data: { readAt: now },
        }),
    ]);
    const rows = await prisma.message.findMany({
        where: { id: { in: messageIds }, recipients: { some: { recipientId: viewerId } } },
        include: { recipients: true, attachments: true },
    });
    return rows.map(mapMessage);
}

export async function markDeliveredForUserInDb(userId: string): Promise<Message[]> {
    const pending = await prisma.messageRecipient.findMany({
        where: { recipientId: userId, deliveredAt: null },
        select: { messageId: true },
    });
    if (!pending.length) return [];

    const messageIds = [...new Set(pending.map((receipt) => receipt.messageId))];
    await prisma.messageRecipient.updateMany({
        where: { recipientId: userId, messageId: { in: messageIds }, deliveredAt: null },
        data: { deliveredAt: new Date() },
    });
    const rows = await prisma.message.findMany({
        where: { id: { in: messageIds } },
        include: { recipients: true, attachments: true },
    });
    return rows.map(mapMessage);
}
