"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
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
    onChangeAction: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    icon?: IconName;
    required?: boolean;
    disabled?: boolean;
    loading?: boolean;
    loadingLabel?: string;
    emptyLabel?: string;
    className?: string;
    triggerClassName?: string;
    variant?: "default" | "admin";
    "aria-label"?: string;
};

type MenuPosition = {
    top?: number;
    bottom?: number;
    left: number;
    width: number;
    maxHeight: number;
};

export default function Select({
    id,
    value,
    onChangeAction,
    options,
    placeholder = "Select an option",
    icon,
    required,
    disabled,
    loading = false,
    loadingLabel = "Loading options…",
    emptyLabel = "No options available",
    className = "",
    triggerClassName,
    variant = "default",
    "aria-label": ariaLabel,
}: Props) {
    const generatedId = useId();
    const listboxId = `${generatedId}-listbox`;
    const triggerRef = useRef<HTMLButtonElement>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLUListElement>(null);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(() =>
        Math.max(
            0,
            options.findIndex((option) => option.value === value),
        ),
    );
    const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
    const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
    const selected = options.find((option) => option.value === value);

    useEffect(() => {
        if (!open) return;

        const dialog = rootRef.current?.closest("dialog");
        setPortalTarget(dialog ?? document.body);

        function updatePosition() {
            const trigger = triggerRef.current;
            if (!trigger) return;
            const rect = trigger.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom - 8;
            const spaceAbove = rect.top - 8;
            const estimatedHeight = Math.min(224, options.length * 40 + 8);
            const opensUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
            const availableSpace = opensUp ? spaceAbove : spaceBelow;

            setMenuPosition({
                ...(opensUp
                    ? { bottom: window.innerHeight - rect.top + 6 }
                    : { top: rect.bottom + 6 }),
                left: rect.left,
                width: rect.width,
                maxHeight: Math.max(96, Math.min(224, availableSpace)),
            });
        }

        function handlePointerDown(event: MouseEvent) {
            const target = event.target as Node;
            if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
            setOpen(false);
        }

        updatePosition();
        document.addEventListener("mousedown", handlePointerDown);
        window.addEventListener("resize", updatePosition);
        window.addEventListener("scroll", updatePosition, true);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            window.removeEventListener("resize", updatePosition);
            window.removeEventListener("scroll", updatePosition, true);
        };
    }, [open, options.length]);

    function openMenu() {
        if (disabled) return;
        const currentIndex = options.findIndex((option) => option.value === value);
        setActiveIndex(currentIndex >= 0 ? currentIndex : 0);
        setOpen(true);
    }

    function selectOption(option: SelectOption) {
        onChangeAction(option.value);
        setOpen(false);
        triggerRef.current?.focus();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (disabled) return;
        if (!open) {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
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
                if (options.length > 0) {
                    setActiveIndex((index) => (index + 1) % options.length);
                }
                break;
            case "ArrowUp":
                event.preventDefault();
                if (options.length > 0) {
                    setActiveIndex((index) => (index - 1 + options.length) % options.length);
                }
                break;
            case "Home":
                event.preventDefault();
                if (options.length > 0) setActiveIndex(0);
                break;
            case "End":
                event.preventDefault();
                if (options.length > 0) setActiveIndex(options.length - 1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                if (options[activeIndex]) selectOption(options[activeIndex]);
                break;
        }
    }

    const activeOption = open ? options[activeIndex] : undefined;
    const menu =
        open && portalTarget && menuPosition
            ? createPortal(
                  <ul
                      ref={menuRef}
                      id={listboxId}
                      role="listbox"
                      tabIndex={-1}
                      style={{
                          position: "fixed",
                          top: menuPosition.top,
                          bottom: menuPosition.bottom,
                          left: menuPosition.left,
                          width: menuPosition.width,
                          maxHeight: menuPosition.maxHeight,
                          zIndex: 1000,
                      }}
                      className={`overflow-auto rounded-2xl border bg-white p-1 ${variant === "admin" ? "border-line" : "border-[#d9d0e1] shadow-[0_12px_32px_-12px_rgba(41,24,62,0.18)]"}`}
                  >
                      {options.length === 0 ? (
                          <li
                              role="status"
                              aria-live="polite"
                              className={`flex items-center gap-2 px-3 py-2 text-[13px] ${variant === "admin" ? "text-muted" : "text-[#655d6e]"}`}
                          >
                              {loading ? (
                                  <>
                                      <span
                                          className={`size-3.5 animate-spin rounded-full border-2 ${variant === "admin" ? "border-line border-t-violet" : "border-[#d9d0e1] border-t-violet"}`}
                                      />
                                      {loadingLabel}
                                  </>
                              ) : (
                                  emptyLabel
                              )}
                          </li>
                      ) : (
                          options.map((option, index) => {
                              const isSelected = option.value === value;
                              const isActive = index === activeIndex;
                              return (
                                  <li
                                      key={option.value}
                                      id={`${generatedId}-option-${index}`}
                                      style={{ animationDelay: `${index * 36}ms` }}
                                      role="option"
                                      aria-selected={isSelected}
                                      onMouseEnter={() => setActiveIndex(index)}
                                      onMouseDown={(event) => {
                                          event.preventDefault();
                                          selectOption(option);
                                      }}
                                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-[14px] transition-colors ${variant === "admin" ? (isSelected ? "bg-lilac font-medium text-plum" : isActive ? "bg-cream text-plum" : "text-ink") : isSelected ? "bg-lilac/70 font-medium text-ink" : isActive ? "bg-[#f5f1f9] text-ink" : "text-ink"} dropdown-option-enter`}
                                  >
                                      <span className="min-w-0 truncate">{option.label}</span>
                                      {isSelected && (
                                          <span className={`shrink-0 ${"text-violet"}`}>
                                              <Icon name="check" size={16} />
                                          </span>
                                      )}
                                  </li>
                              );
                          })
                      )}
                  </ul>,
                  portalTarget,
              )
            : null;

    return (
        <>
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
                    aria-busy={loading}
                    aria-activedescendant={
                        activeOption ? `${generatedId}-option-${activeIndex}` : undefined
                    }
                    disabled={disabled}
                    onClick={() => (open ? setOpen(false) : openMenu())}
                    onKeyDown={handleKeyDown}
                    className={`${triggerClassName ?? field} flex cursor-pointer items-center justify-between gap-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${icon ? "pl-10!" : ""} ${open ? (variant === "admin" ? "border-violet ring-2 ring-violet/15" : "border-violet ring-3 ring-violet/12") : ""}`}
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
            </div>
            {menu}
        </>
    );
}
