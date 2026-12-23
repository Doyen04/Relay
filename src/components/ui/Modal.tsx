"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Icon from "./Icon";
import { iconButton } from "@/styles/ui-classes";

export default function Modal({
    title,
    children,
    close,
}: {
    title: string;
    children: ReactNode;
    close: () => void;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);
    return (
        <dialog
            ref={ref}
            aria-label={title}
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
            className="m-auto max-h-[90dvh] w-[min(calc(100%-2rem),32rem)] overflow-y-auto rounded-3xl border border-line bg-white p-5 text-ink shadow-2xl backdrop:bg-plum/50 sm:p-6"
        >
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight">{title}</h2>
                <button className={iconButton} onClick={close} aria-label="Close" title="Close">
                    <Icon name="close" />
                </button>
            </div>
            {children}
        </dialog>
    );
}
