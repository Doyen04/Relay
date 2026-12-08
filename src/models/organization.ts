import type { Department, Person } from "./types"

export const departments: Department[] = [
  { name: "Executive", parent: "" },
  { name: "Operations", parent: "Executive" },
  { name: "Logistics", parent: "Operations" },
  { name: "People", parent: "Executive" },
]

export const parentOf = (name: string) => departments.find(d => d.name === name)?.parent ?? ""

export const isHead = (person: Person) => person.role === "Department head" || person.role === "Top head"

export function directHead(person: Person, people: Person[]): Person | undefined {
  const department = person.role === "Member" ? person.department : person.role === "Department head" ? parentOf(person.department) : ""
  return department ? people.find(p => p.department === department && isHead(p)) : undefined
}

export function departmentTree(): (Department & { depth: number })[] {
  const out: (Department & { depth: number })[] = []
  const walk = (parent: string, depth: number) => departments.filter(d => d.parent === parent).forEach(d => { out.push({ ...d, depth }); walk(d.name, depth + 1) })
  walk("", 0)
  return out
}

export function assignDepartmentHead(people: Person[], departmentName: string, userId: string): Person[] {
  const role = departmentName === "Executive" ? "Top head" : "Department head"
  const head = people.find(p => p.department === departmentName && isHead(p))
  return people.map(p => p.id === userId ? { ...p, role } : p.id === head?.id ? { ...p, role: "Member" } : p)
}
