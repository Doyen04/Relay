"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";
import { field } from "@/styles/ui-classes";

export type SelectOption = {
    value: string;
    label: string;
    description?: string;
};

type Props = {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    icon?: IconName;
    required?: boolean;
    disabled?: boolean;
    className?: string;
    triggerClassName?: string;
    "aria-label"?: string;
};

export default function Select({
    id,
    value,
    onChange,
    options,
    placeholder = "Select an option",
    icon,
    required,
    disabled,
    className = "",
    triggerClassName,
    "aria-label": ariaLabel,
}: Props) {
    const generatedId = useId();
    const listboxId = `${generatedId}-listbox`;
    const triggerRef = useRef<HTMLButtonElement>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(() =>
        Math.max(
            0,
            options.findIndex((o) => o.value === value),
        ),
    );

    const selected = options.find((o) => o.value === value);

    useEffect(() => {
        if (!open) return;
        function handlePointerDown(event: MouseEvent) {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
        }
        document.addEventListener("mousedown", handlePointerDown);
        return () => document.removeEventListener("mousedown", handlePointerDown);
    }, [open]);

    function openMenu() {
        if (disabled || options.length === 0) return;
        const currentIndex = options.findIndex((o) => o.value === value);
        setActiveIndex(currentIndex >= 0 ? currentIndex : 0);
        setOpen(true);
    }

    function selectOption(option: SelectOption) {
        onChange(option.value);
        setOpen(false);
        triggerRef.current?.focus();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (disabled) return;
        if (!open) {
            if (
                event.key === "ArrowDown" ||
                event.key === "ArrowUp" ||
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();
                openMenu();
            }
            return;
        }

        switch (event.key) {
            case "Escape":
                event.preventDefault();
                setOpen(false);
                break;
            case "Tab":
                setOpen(false);
                break;
            case "ArrowDown":
                event.preventDefault();
                setActiveIndex((index) => (index + 1) % options.length);
                break;
            case "ArrowUp":
                event.preventDefault();
                setActiveIndex((index) => (index - 1 + options.length) % options.length);
                break;
            case "Home":
                event.preventDefault();
                setActiveIndex(0);
                break;
            case "End":
                event.preventDefault();
                setActiveIndex(options.length - 1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                if (options[activeIndex]) selectOption(options[activeIndex]);
                break;
        }
    }

    const activeOption = open ? options[activeIndex] : undefined;

    return (
        <div ref={rootRef} className={`relative ${className}`}>
            <button
                ref={triggerRef}
                id={id}
                type="button"
                role="combobox"
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-required={required}
                aria-activedescendant={
                    activeOption ? `${generatedId}-option-${activeIndex}` : undefined
                }
                disabled={disabled}
                onClick={() => (open ? setOpen(false) : openMenu())}
                onKeyDown={handleKeyDown}
                className={`${triggerClassName ?? field} flex cursor-pointer items-center justify-between gap-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${icon ? "!pl-10" : ""} ${open ? "border-violet ring-3 ring-violet/12" : ""}`}
            >
                {icon && (
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">
                        <Icon name={icon} size={18} />
                    </span>
                )}
                <span className={`truncate ${selected ? "text-ink" : "text-placeholder"}`}>
                    {selected ? selected.label : placeholder}
                </span>
                <span
                    className={`shrink-0 text-muted transition-transform duration-150 ${open ? "rotate-180 text-violet" : ""}`}
                >
                    <Icon name="chevronDown" size={18} />
                </span>
            </button>

            {open && (
                <ul
                    id={listboxId}
                    role="listbox"
                    tabIndex={-1}
                    className="absolute right-0 left-0 z-30 mt-1.5 max-h-56 overflow-auto rounded-xl border border-[#d9d0e1] bg-white p-1 shadow-[0_12px_32px_-12px_rgba(41,24,62,0.18)]"
                >
                    {options.map((option, index) => {
                        const isSelected = option.value === value;
                        const isActive = index === activeIndex;
                        return (
                            <li
                                key={option.value}
                                id={`${generatedId}-option-${index}`}
                                role="option"
                                aria-selected={isSelected}
                                onMouseEnter={() => setActiveIndex(index)}
                                onMouseDown={(event) => {
                                    event.preventDefault();
                                    selectOption(option);
                                }}
                                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${isSelected ? "bg-lilac/70 font-medium text-ink" : isActive ? "bg-[#f5f1f9] text-ink" : "text-ink"}`}
                            >
                                <span className="min-w-0 truncate">{option.label}</span>
                                {isSelected && (
                                    <span className="shrink-0 text-violet">
                                        <Icon name="check" size={16} />
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
