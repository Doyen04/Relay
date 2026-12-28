"use client";

import { useEffect, useRef } from "react";

type MenuItem = {
    label: string;
    onSelect: () => void;
    danger?: boolean;
};

type Props = {
    x: number;
    y: number;
    items: MenuItem[];
    onClose: () => void;
};

export default function MessageContextMenu({ x, y, items, onClose }: Props) {
    const menuRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    useEffect(() => {
        menuRef.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeRef.current();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    return (
        <div className="fixed inset-0 z-50" onClick={onClose}>
            <div
                ref={menuRef}
                role="menu"
                aria-label="Message actions"
                onClick={(event) => event.stopPropagation()}
                className="fixed w-52 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-xl"
                style={{ left: x, top: y }}
            >
                {items.map((item) => (
                    <button
                        key={item.label}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                            onClose();
                            item.onSelect();
                        }}
                        className={`flex min-h-10 w-full items-center rounded-xl px-3 text-left text-sm font-medium hover:bg-cream ${item.danger ? "text-danger" : "text-ink"}`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
