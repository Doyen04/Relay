import { parentOf } from "./organization";
import type { Department, Person } from "./types";

export function canSend(sender: Person, recipient: Person, departments: Department[]): boolean {
    if (sender.id === recipient.id || recipient.role === "Administrator") return false;
    if (sender.role === "Top head") return recipient.role === "Department head";
    if (sender.role === "Member") return sender.department === recipient.department;
    if (sender.role !== "Department head") return false;
    if (recipient.role === "Member") return recipient.department === sender.department;
    if (recipient.department === parentOf(sender.department, departments)) return true;
    for (
        let next = parentOf(recipient.department, departments);
        next;
        next = parentOf(next, departments)
    ) {
        if (next === sender.department) return true;
    }
    return false;
}

export function selectableRecipients(
    person: Person,
    people: Person[],
    departments: Department[],
): Person[] {
    return people.filter((p) => canSend(person, p, departments));
}

export function departmentMembers(
    person: Person,
    people: Person[],
    departments: Department[],
): Person[] {
    return people.filter(
        (p) =>
            p.department === person.department &&
            p.role === "Member" &&
            canSend(person, p, departments),
    );
}

export function canReplyTo(
    person: Person,
    recipients: Person[],
    departments: Department[],
): boolean {
    return recipients.every((r) => canSend(person, r, departments));
}
