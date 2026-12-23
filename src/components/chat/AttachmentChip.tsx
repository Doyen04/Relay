"use client";

import { fileSize } from "@/models/format";
import Icon from "@/components/ui/Icon";

type Props = {
    file: File;
    onRemove: () => void;
};

export default function AttachmentChip({ file, onRemove }: Props) {
    return (
        <li className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border border-sand bg-cream py-1 pr-1 pl-3 text-sm">
            <Icon name="file" size={16} />
            <span className="truncate font-semibold">{file.name}</span>
            <span className="shrink-0 text-xs text-muted">{fileSize(file.size)}</span>
            <button
                type="button"
                aria-label={`Remove ${file.name}`}
                title="Remove"
                onClick={onRemove}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-danger hover:bg-danger-soft"
            >
                <Icon name="close" size={16} />
            </button>
        </li>
    );
}
