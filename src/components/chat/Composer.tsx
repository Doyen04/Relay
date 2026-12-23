"use client";

import type { FormEvent, KeyboardEvent, RefObject } from "react";
import type { Person, Thread } from "@/models/types";
import Icon from "@/components/ui/Icon";
import { iconButton, secondary } from "@/styles/ui-classes";
import AttachmentChip from "./AttachmentChip";

type Props = {
    canReply: boolean;
    title: string;
    other: Person | undefined;
    firstName: (id: string) => string;
    active: Thread;
    draft: string;
    files: File[];
    error: string;
    inputRef: RefObject<HTMLTextAreaElement | null>;
    fileRef: RefObject<HTMLInputElement | null>;
    onDraftChange: (value: string) => void;
    onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
    onSend: (event?: FormEvent) => void;
    onFileChange: (files: File[]) => void;
    onRemoveFile: (index: number) => void;
    head: Person | undefined;
    showHeadAction: boolean;
    onMessageHead: () => void;
};

export default function Composer({
    canReply,
    title,
    other,
    firstName,
    draft,
    files,
    error,
    inputRef,
    fileRef,
    onDraftChange,
    onKeyDown,
    onSend,
    onFileChange,
    onRemoveFile,
    head,
    showHeadAction,
    onMessageHead,
}: Props) {
    if (!canReply) {
        return (
            <div className="border-t border-line bg-cream px-4 py-4 sm:px-6">
                <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lilac text-violet">
                        <Icon name="lock" size={18} />
                    </span>
                    <p className="min-w-0 flex-[1_1_12rem] text-sm font-bold">
                        You can’t reply to {title} directly.
                    </p>
                    {head && showHeadAction && (
                        <button className={secondary} onClick={onMessageHead}>
                            Message {firstName(head.id)}
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={onSend} className="border-t border-line bg-white px-3 py-3 sm:px-6">
            <div className="mx-auto max-w-3xl">
                {error && (
                    <p
                        role="alert"
                        className="mb-2 rounded-xl bg-danger-soft px-3 py-2 text-sm font-bold text-danger"
                    >
                        {error}
                    </p>
                )}
                {files.length > 0 && (
                    <ul aria-label="Attachments" className="mb-2 flex flex-wrap gap-2">
                        {files.map((file, i) => (
                            <AttachmentChip
                                key={`${file.name}-${file.size}-${i}`}
                                file={file}
                                onRemove={() => onRemoveFile(i)}
                            />
                        ))}
                    </ul>
                )}
                <div className="flex items-end gap-1.5 rounded-[24px] border border-line bg-white p-1.5 transition-colors focus-within:border-violet focus-within:ring-2 focus-within:ring-violet/20">
                    <input
                        ref={fileRef}
                        type="file"
                        multiple
                        tabIndex={-1}
                        aria-hidden="true"
                        className="sr-only"
                        onChange={(e) => {
                            onFileChange(Array.from(e.target.files ?? []));
                            e.target.value = "";
                        }}
                    />
                    <button
                        type="button"
                        aria-label="Attach files"
                        title="Attach files"
                        onClick={() => fileRef.current?.click()}
                        className={iconButton}
                    >
                        <Icon name="clip" />
                    </button>
                    <label htmlFor="composer" className="sr-only">
                        Message {title}
                    </label>
                    <textarea
                        id="composer"
                        ref={inputRef}
                        rows={1}
                        value={draft}
                        onKeyDown={onKeyDown}
                        onChange={(e) => {
                            onDraftChange(e.target.value);
                            e.target.style.height = "auto";
                            e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
                        }}
                        placeholder={`Message ${other ? firstName(other.id) : title}`}
                        className="max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-1 py-2.5 text-[15px] leading-6 outline-none placeholder:text-placeholder"
                    />
                    <button
                        type="submit"
                        aria-label="Send message"
                        title="Send message"
                        disabled={!draft.trim() && !files.length}
                        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-violet text-white transition-colors hover:bg-[#502490] disabled:cursor-not-allowed disabled:bg-lilac disabled:text-muted"
                    >
                        <Icon name="send" size={19} />
                    </button>
                </div>
            </div>
        </form>
    );
}
