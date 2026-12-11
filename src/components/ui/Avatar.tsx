import Icon from "./Icon";
import type { Person } from "@/models/types";

const tones = ["bg-lilac text-ink", "bg-sand text-ink", "bg-violet text-white"];
const sizes = { sm: "size-8 text-[11px]", md: "size-11 text-sm" };

export default function Avatar({ person, group = false, size = "md", presence = false }: { person?: Person; group?: boolean; size?: "sm" | "md"; presence?: boolean }) {
  const seed = [...(person?.id ?? "")].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const tone = group ? "bg-violet text-white" : tones[seed % tones.length];
  const initials = person ? person.name.split(" ").map(part => part[0]).slice(0, 2).join("") : "?";
  return <span className="relative inline-flex shrink-0" aria-hidden="true">
    <span className={`grid place-items-center rounded-full font-bold ${sizes[size]} ${tone}`}>{group ? <Icon name="users" size={size === "sm" ? 16 : 20}/> : initials}</span>
    {presence && person && <span className={`absolute -right-0.5 -bottom-0.5 rounded-full border-2 border-white ${size === "sm" ? "size-3" : "size-3.5"} ${person.online ? "bg-violet" : "bg-[#c4bccb]"}`}/>}
  </span>;
}
