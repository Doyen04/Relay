export type Role = "Top head" | "Department head" | "Member";

export type Person = {
    id: string;
    name: string;
    department: string;
    role: Role;
    isAdmin: boolean;
    emailVerified: boolean;
    webAppInstalled: boolean;
    notifications: boolean;
    pushEnabled: boolean;
    online: boolean;
    email?: string;
    title?: string;
    bio?: string;
    avatarColor?: AvatarTone;
    avatarImage?: string;
};

export type AvatarTone = "lilac" | "sand" | "violet" | "plum";

export type Receipt = {
    id: string;
    delivered?: number;
    read?: number;
};

export type MessageAttachment = {
    id: string;
    name: string;
    size: number;
    type: string;
    content?: string;
    url?: string;
    pathname?: string;
};

export type Message = {
    id: string;
    from: string;
    to: Receipt[];
    body: string;
    time: number;
    editedAt?: number;
    files: MessageAttachment[];
    forwarded?: { from: string; body: string };
};

export type Department = {
    id?: string;
    name: string;
    parent: string;
};

export type Thread = {
    key: string;
    ids: string[];
    messages: Message[];
    unread: number;
};

export type MessageStatus = {
    icon: "check" | "checks";
    read: boolean;
    label: string;
};
