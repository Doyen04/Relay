import type { MessageAttachment } from "@/models/types";

export function isAppleMobile(): boolean {
    if (typeof navigator === "undefined") return false;
    return (
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
}

export function readAttachment(file: File): Promise<MessageAttachment> {
    return new Promise((resolve) => {
        const attachment: MessageAttachment = {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            type: file.type,
        };
        const reader = new FileReader();
        reader.onload = () => resolve({ ...attachment, content: String(reader.result) });
        reader.onerror = () => resolve(attachment);
        reader.readAsDataURL(file);
    });
}
