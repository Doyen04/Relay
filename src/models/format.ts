const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

export const clock = (time: number) => timeFormat.format(time);

export function startOfDay(time: number): number {
    const date = new Date(time);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
}


export function dayLabel(time: number): string {
    const days = Math.round((startOfDay(Date.now()) - startOfDay(time)) / 86_400_000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric",
    }).format(time);
}

export function listTime(time: number): string {
    const label = dayLabel(time);
    if (label === "Today") return clock(time);
    if (label === "Yesterday") return label;
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(time);
}

export function stamp(time: number): string {
    const label = dayLabel(time);
    return `${label === "Today" || label === "Yesterday" ? label.toLowerCase() : label} at ${clock(time)}`;
}

export function fileSize(bytes: number): string {
    return bytes < 1024
        ? `${bytes} B`
        : bytes < 1_048_576
          ? `${(bytes / 1024).toFixed(1)} KB`
          : `${(bytes / 1_048_576).toFixed(1)} MB`;
}
