import type { Role } from "@/models/types";

export function routeFor(role: Role) {
    return role === "Administrator" ? "/admin" : "/workspace";
}
