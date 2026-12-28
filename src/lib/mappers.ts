import type {
    AvatarTone as DbAvatarTone,
    Department as DbDepartment,
    Message as DbMessage,
    MessageAttachment as DbAttachment,
    MessageRecipient as DbRecipient,
    Role as DbRole,
    User as DbUser,
} from "@/generated/prisma/client";
import type {
    AvatarTone,
    Department,
    Message,
    MessageAttachment,
    Person,
    Receipt,
    Role,
} from "@/models/types";

export const ROLE_FROM_DB: Record<DbRole, Role> = {
    TOP_HEAD: "Top head",
    DEPARTMENT_HEAD: "Department head",
    MEMBER: "Member",
};

export const ROLE_TO_DB: Record<Role, DbRole> = {
    "Top head": "TOP_HEAD",
    "Department head": "DEPARTMENT_HEAD",
    Member: "MEMBER",
};

export function mapDepartments(rows: DbDepartment[]): Department[] {
    const byId = new Map(rows.map((row) => [row.id, row.name]));
    return rows.map((row) => ({
        id: row.id,
        name: row.name,
        parent: row.parentId ? (byId.get(row.parentId) ?? "") : "",
    }));
}

export function mapPerson(
    row: DbUser & {
        department?: DbDepartment | null;
        pushSubscriptions?: Array<{ id: string }>;
    },
): Person {
    return {
        id: row.id,
        name: row.name,
        department: row.department?.name ?? "",
        role: ROLE_FROM_DB[row.role],
        isAdmin: row.isAdmin,
        emailVerified: row.emailVerified,
        webAppInstalled: row.webAppInstalledAt !== null,
        notifications: row.notifications,
        pushEnabled: Boolean(row.pushSubscriptions?.length),
        online: row.online,
        email: row.email,
        title: row.title ?? undefined,
        bio: row.bio ?? undefined,
        avatarColor: row.avatarColor as AvatarTone,
        avatarImage: row.image ?? undefined,
    };
}

export function mapAttachment(row: DbAttachment): MessageAttachment {
    return {
        id: row.id,
        name: row.name,
        size: row.size,
        type: row.mimeType,
        content: row.blobUrl.startsWith("data:") ? row.blobUrl : undefined,
        url: row.blobUrl.startsWith("data:") ? undefined : row.blobUrl,
        pathname: row.blobPathname,
    };
}

export function mapReceipt(row: DbRecipient): Receipt {
    return {
        id: row.recipientId,
        delivered: row.deliveredAt?.getTime(),
        read: row.readAt?.getTime(),
    };
}

export function mapMessage(
    row: DbMessage & {
        recipients: DbRecipient[];
        attachments: DbAttachment[];
    },
): Message {
    return {
        id: row.id,
        from: row.senderId,
        to: row.recipients.map(mapReceipt),
        body: row.body,
        time: row.createdAt.getTime(),
        editedAt: row.editedAt?.getTime(),
        files: row.attachments.map(mapAttachment),
        forwarded:
            row.forwardedFromUserId || row.forwardedBody
                ? {
                      from: row.forwardedFromUserId ?? "",
                      body: row.forwardedBody ?? "",
                  }
                : undefined,
    };
}

export function toDbAvatarTone(tone?: AvatarTone): DbAvatarTone {
    return tone ?? "lilac";
}
