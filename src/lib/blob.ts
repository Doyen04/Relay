import { del, head, list, put, type PutBlobResult } from "@vercel/blob";

export const BLOB_MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
export const BLOB_MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_AVATAR_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
] as const;

export type BlobUploadResult = {
    url: string;
    pathname: string;
    contentType: string;
    size: number;
};

function ensureToken() {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
        throw new Error("BLOB_READ_WRITE_TOKEN is not configured.");
    }
}

export function sanitizeFilename(name: string): string {
    const cleaned = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return cleaned || "file";
}

function toUploadResult(blob: PutBlobResult, size: number, fallbackType: string): BlobUploadResult {
    return {
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType || fallbackType,
        size,
    };
}

export async function uploadAvatar(userId: string, file: File): Promise<BlobUploadResult> {
    ensureToken();

    if (!(ALLOWED_AVATAR_TYPES as readonly string[]).includes(file.type)) {
        throw new Error("Avatar must be a JPEG, PNG, WebP, or GIF image.");
    }
    if (file.size === 0) {
        throw new Error("Avatar file is empty.");
    }
    if (file.size > BLOB_MAX_AVATAR_BYTES) {
        throw new Error("Avatar must be 5 MB or smaller.");
    }

    const pathname = `avatars/${sanitizeFilename(userId)}/${Date.now()}-${sanitizeFilename(file.name)}`;
    const blob = await put(pathname, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type,
    });

    return toUploadResult(blob, file.size, file.type);
}

export async function uploadAttachment(userId: string, file: File): Promise<BlobUploadResult> {
    ensureToken();

    if (file.size === 0) {
        throw new Error("Attachment file is empty.");
    }
    if (file.size > BLOB_MAX_ATTACHMENT_BYTES) {
        throw new Error("Attachment must be 10 MB or smaller.");
    }

    const contentType = file.type || "application/octet-stream";
    const pathname = `attachments/${sanitizeFilename(userId)}/${Date.now()}-${sanitizeFilename(file.name)}`;
    const blob = await put(pathname, file, {
        access: "public",
        addRandomSuffix: true,
        contentType,
    });

    return toUploadResult(blob, file.size, contentType);
}

export async function deleteBlob(urlOrPathname: string): Promise<void> {
    ensureToken();
    await del(urlOrPathname);
}

export async function getBlobInfo(urlOrPathname: string) {
    ensureToken();
    return head(urlOrPathname);
}

export async function listBlobs(prefix?: string, limit = 100) {
    ensureToken();
    return list({ prefix, limit });
}
