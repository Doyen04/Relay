"use client";

import type { MessageAttachment } from "@/models/types";
import { fileSize } from "@/models/format";
import Icon from "@/components/ui/Icon";

function download(file: MessageAttachment) {
    if (file.url?.startsWith("blob:") || (file.url && !file.pathname)) {
        const link = document.createElement("a");
        link.href = file.url;
        link.download = file.name;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.click();
        return;
    }
    if (file.pathname) {
        const link = document.createElement("a");
        link.href = `/api/attachments/${encodeURIComponent(file.id)}`;
        link.download = file.name;
        link.click();
        return;
    }
    const dataUrl = file.content?.startsWith("data:") ? file.content : "";
    const url =
        dataUrl ||
        URL.createObjectURL(
            new Blob([file.content ?? "Demo attachment: " + file.name], {
                type: file.type || "application/octet-stream",
            }),
        );
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    if (!dataUrl) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Props = {
    file: MessageAttachment;
    mine: boolean;
};

export default function AttachmentCard({ file, mine }: Props) {
    const isImage = file.type.startsWith("image/");
    const previewSrc = file.url?.startsWith("blob:")
        ? file.url
        : file.pathname
          ? `/api/attachments/${encodeURIComponent(file.id)}?inline=1`
          : file.content?.startsWith("data:")
            ? file.content
            : file.url;

    return (
        <div className={`mt-2 min-w-0 rounded-2xl p-2 ${mine ? "bg-white/15" : "bg-white"}`}>
            {isImage && previewSrc && (
                <img
                    src={previewSrc}
                    alt={file.name}
                    className="mb-2 max-h-64 w-full max-w-72 rounded-xl bg-white/50 object-contain"
                />
            )}
            <div className="flex min-w-0 items-center gap-3 pl-1">
                {!isImage && <Icon name="file" />}
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{file.name}</span>
                    <span className="block text-xs">{fileSize(file.size)}</span>
                </span>
                <button
                    type="button"
                    aria-label={`Download ${file.name}`}
                    title="Download"
                    onClick={() => download(file)}
                    className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl ${mine ? "hover:bg-white/20 focus-visible:outline-white" : "hover:bg-lilac"}`}
                >
                    <Icon name="download" size={18} />
                </button>
            </div>
        </div>
    );
}
