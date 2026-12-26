import type { Department, Person } from "./types";

export const parentOf = (name: string, departments: Department[]) =>
    departments.find((d) => d.name === name)?.parent ?? "";

export const isHead = (person: Person) =>
    person.role === "Department head" || person.role === "Top head";

export function directHead(
    person: Person,
    people: Person[],
    departments: Department[],
): Person | undefined {
    const department =
        person.role === "Member"
            ? person.department
            : person.role === "Department head"
              ? parentOf(person.department, departments)
              : "";
    return department ? people.find((p) => p.department === department && isHead(p)) : undefined;
}

export function departmentTree(departments: Department[]): (Department & { depth: number })[] {
    const out: (Department & { depth: number })[] = [];
    const walk = (parent: string, depth: number) =>
        departments
            .filter((d) => d.parent === parent)
            .forEach((d) => {
                out.push({ ...d, depth });
                walk(d.name, depth + 1);
            });
    walk("", 0);
    return out;
}

export function assignDepartmentHead(
    people: Person[],
    departmentName: string,
    userId: string,
): Person[] {
    const role = departmentName === "Church Administration" ? "Top head" : "Department head";
    const head = people.find((p) => p.department === departmentName && isHead(p));
    return people.map((p) =>
        p.id === userId ? { ...p, role } : p.id === head?.id ? { ...p, role: "Member" } : p,
    );
}
