import Icon from "./Icon";
import type { AvatarTone, Person } from "@/models/types";

const tones: Record<AvatarTone, string> = {
    lilac: "bg-lilac text-ink",
    sand: "bg-sand text-ink",
    violet: "bg-violet text-white",
    plum: "bg-plum text-white",
};
const fallbackTones: AvatarTone[] = ["lilac", "sand", "violet", "plum"];
const sizes = { sm: "size-8 text-[11px]", md: "size-11 text-sm", lg: "size-16 text-lg" };

function getAvatarSrc(image: string | undefined, userId: string | undefined) {
    if (!image || !userId) return image;
    try {
        const url = new URL(image);
        if (url.hostname.endsWith(".private.blob.vercel-storage.com")) {
            return `/api/users/${encodeURIComponent(userId)}/avatar`;
        }
    } catch {
        return image;
    }
    return image;
}

export default function Avatar({
    person,
    group = false,
    size = "md",
    presence = false,
}: {
    person?: Person;
    group?: boolean;
    size?: "sm" | "md" | "lg";
    presence?: boolean;
}) {
    const seed = [...(person?.id ?? "")].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const tone = tones[person?.avatarColor ?? fallbackTones[seed % fallbackTones.length]];
    const avatarSrc = getAvatarSrc(person?.avatarImage, person?.id);
    const initials = person
        ? person.name
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
        : "?";
    return (
        <span className="relative inline-flex shrink-0" aria-hidden="true">
            <span
                className={`grid place-items-center overflow-hidden rounded-full font-bold ${sizes[size]} ${tone}`}
            >
                {person?.avatarImage ? (
                    <img alt="" className="size-full rounded-full object-cover" src={avatarSrc} />
                ) : group ? (
                    <Icon name="users" size={size === "sm" ? 16 : 20} />
                ) : (
                    initials
                )}
            </span>
            {presence && person && (
                <span
                    className={`absolute -right-0.5 -bottom-0.5 rounded-full border-2 border-white ${size === "sm" ? "size-3" : size === "lg" ? "size-4" : "size-3.5"}
 ${person.online ? "bg-violet" : "bg-[#c4bccb]"}`}
                />
            )}
        </span>
    );
}
