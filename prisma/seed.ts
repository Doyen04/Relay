import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role, type AvatarTone } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL or DATABASE_URL_UNPOOLED is required to run the seed script.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const departmentSeeds = [
    { id: "executive", name: "Church Administration", parentId: null },
    { id: "it", name: "IT", parentId: "executive" },
    { id: "music", name: "Music", parentId: "executive" },
    { id: "operations", name: "Operations", parentId: "executive" },
    { id: "logistics", name: "Logistics", parentId: "operations" },
    { id: "people", name: "People", parentId: "executive" },
];

const userSeeds: Array<{
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    title: string;
    bio: string;
    departmentId: string;
    role: Role;
    isAdmin?: boolean;
    notifications: boolean;
    online: boolean;
    avatarColor: AvatarTone;
}> = [
    {
        id: "maya",
        name: "Maya Chen",
        email: "maya@relay.demo",
        emailVerified: true,
        title: "Church Administrator",
        bio: "Leading the church and its ministry teams.",
        departmentId: "executive",
        role: Role.TOP_HEAD,
        notifications: true,
        online: true,
        avatarColor: "lilac",
    },
    {
        id: "alex",
        name: "Alex Morgan",
        email: "alex@relay.demo",
        emailVerified: true,
        title: "Operations Lead",
        bio: "Keeping the daily operation moving.",
        departmentId: "operations",
        role: Role.DEPARTMENT_HEAD,
        notifications: true,
        online: true,
        avatarColor: "sand",
    },
    {
        id: "jordan",
        name: "Jordan Lee",
        email: "jordan@relay.demo",
        emailVerified: true,
        title: "Operations Coordinator",
        bio: "Coordinating shifts and handovers.",
        departmentId: "operations",
        role: Role.MEMBER,
        notifications: true,
        online: true,
        avatarColor: "violet",
    },
    {
        id: "sam",
        name: "Sam Rivera",
        email: "sam@relay.demo",
        emailVerified: true,
        title: "Driver",
        bio: "On the road early and back before dark.",
        departmentId: "operations",
        role: Role.MEMBER,
        notifications: false,
        online: false,
        avatarColor: "plum",
    },
    {
        id: "priya",
        name: "Priya Shah",
        email: "priya@relay.demo",
        emailVerified: true,
        title: "Logistics Lead",
        bio: "Making sure every route is covered.",
        departmentId: "logistics",
        role: Role.DEPARTMENT_HEAD,
        notifications: true,
        online: true,
        avatarColor: "lilac",
    },
    {
        id: "taylor",
        name: "Taylor Brooks",
        email: "taylor@relay.demo",
        emailVerified: true,
        title: "Driver",
        bio: "Friday schedules and depot handovers.",
        departmentId: "logistics",
        role: Role.MEMBER,
        notifications: true,
        online: true,
        avatarColor: "sand",
    },
    {
        id: "drew",
        name: "Drew Ellis",
        email: "drew@relay.demo",
        emailVerified: true,
        title: "People Lead",
        bio: "Hiring, onboarding and team care.",
        departmentId: "people",
        role: Role.DEPARTMENT_HEAD,
        notifications: false,
        online: false,
        avatarColor: "violet",
    },
    {
        id: "chris",
        name: "Chris Patel",
        email: "chris@relay.demo",
        emailVerified: true,
        title: "IT Lead",
        bio: "Supporting the church’s technology and systems.",
        departmentId: "it",
        role: Role.DEPARTMENT_HEAD,
        notifications: true,
        online: true,
        avatarColor: "sand",
    },
    {
        id: "amara",
        name: "Amara Okafor",
        email: "amara@relay.demo",
        emailVerified: true,
        title: "Music Director",
        bio: "Coordinating worship music and the choir.",
        departmentId: "music",
        role: Role.DEPARTMENT_HEAD,
        notifications: true,
        online: true,
        avatarColor: "lilac",
    },
    {
        id: "admin",
        name: "Robin Parker",
        email: "admin@relay.demo",
        emailVerified: true,
        title: "Workspace Administrator",
        bio: "Keeping Relay running for everyone.",
        departmentId: "executive",
        role: Role.MEMBER,
        isAdmin: true,
        notifications: true,
        online: true,
        avatarColor: "plum",
    },
];

function createMessageSeeds(now: number) {
    const minute = 60_000;
    const hour = 60 * minute;
    const scheduleText = "Route,Driver,Start\nNorth,Taylor,07:00\nSouth,Kai,07:30";
    const handoverText =
        "Night shift handover\n\n- All stations staffed\n- Dock 3 maintenance complete";

    return [
        {
            id: "m1",
            senderId: "maya",
            body: "Morning Alex. Could you send me the Operations priorities ahead of Monday’s leadership briefing?",
            createdAt: new Date(now - 26 * hour),
            recipients: [
                {
                    recipientId: "alex",
                    deliveredAt: new Date(now - 26 * hour),
                    readAt: new Date(now - 26 * hour + 4 * minute),
                },
            ],
            attachments: [],
        },
        {
            id: "m2",
            senderId: "alex",
            body: "Of course. I’ll pull them together with the team today.",
            createdAt: new Date(now - 25.9 * hour),
            recipients: [
                {
                    recipientId: "maya",
                    deliveredAt: new Date(now - 25.9 * hour),
                    readAt: new Date(now - 25.8 * hour),
                },
            ],
            attachments: [],
        },
        {
            id: "m3",
            senderId: "priya",
            body: "We’re short two drivers on Thursday. Could Operations lend support?",
            createdAt: new Date(now - 5 * hour),
            recipients: [
                {
                    recipientId: "alex",
                    deliveredAt: new Date(now - 5 * hour),
                    readAt: new Date(now - 4.9 * hour),
                },
            ],
            attachments: [],
        },
        {
            id: "m4",
            senderId: "alex",
            body: "Yes. I’ll confirm names by tomorrow morning.",
            createdAt: new Date(now - 4.8 * hour),
            recipients: [
                {
                    recipientId: "priya",
                    deliveredAt: new Date(now - 4.8 * hour),
                    readAt: new Date(now - 4.7 * hour),
                },
            ],
            attachments: [],
        },
        {
            id: "m5",
            senderId: "alex",
            body: "Team, please share your top three priorities for this week by Thursday.",
            createdAt: new Date(now - 3 * hour),
            recipients: [
                {
                    recipientId: "jordan",
                    deliveredAt: new Date(now - 3 * hour),
                    readAt: new Date(now - 2.8 * hour),
                },
                { recipientId: "sam", deliveredAt: null, readAt: null },
            ],
            attachments: [],
        },
        {
            id: "m6",
            senderId: "maya",
            body: "Priya, great work on the regional rollout. Keep Alex updated on resourcing.",
            createdAt: new Date(now - 2 * hour),
            recipients: [
                { recipientId: "priya", deliveredAt: new Date(now - 2 * hour), readAt: null },
            ],
            attachments: [],
        },
        {
            id: "m7",
            senderId: "taylor",
            body: "Friday’s delivery schedule is attached.",
            createdAt: new Date(now - 90 * minute),
            recipients: [
                { recipientId: "priya", deliveredAt: new Date(now - 90 * minute), readAt: null },
            ],
            attachments: [
                {
                    id: "friday-schedule",
                    name: "friday-schedule.csv",
                    size: scheduleText.length,
                    mimeType: "text/csv",
                    blobUrl: `data:text/csv;base64,${Buffer.from(scheduleText).toString("base64")}`,
                    blobPathname: "seed/friday-schedule.csv",
                    uploadedById: "taylor",
                },
            ],
        },
        {
            id: "m8",
            senderId: "maya",
            body: "Thanks. Please flag any cross-team dependencies too. Logistics may need support next week.",
            createdAt: new Date(now - 50 * minute),
            recipients: [
                { recipientId: "alex", deliveredAt: new Date(now - 50 * minute), readAt: null },
            ],
            attachments: [],
        },
        {
            id: "m9",
            senderId: "jordan",
            body: "Handover notes for the night shift are ready. Everything is on track.",
            createdAt: new Date(now - 35 * minute),
            recipients: [
                { recipientId: "alex", deliveredAt: new Date(now - 35 * minute), readAt: null },
            ],
            attachments: [
                {
                    id: "handover-notes",
                    name: "handover-notes.txt",
                    size: handoverText.length,
                    mimeType: "text/plain",
                    blobUrl: `data:text/plain;base64,${Buffer.from(handoverText).toString("base64")}`,
                    blobPathname: "seed/handover-notes.txt",
                    uploadedById: "jordan",
                },
            ],
        },
        {
            id: "m10",
            senderId: "jordan",
            body: "Could you cover the 7am check-in tomorrow?",
            createdAt: new Date(now - 20 * minute),
            recipients: [{ recipientId: "sam", deliveredAt: null, readAt: null }],
            attachments: [],
        },
        {
            id: "m11",
            senderId: "maya",
            body: "Drew, please share the hiring plan for next quarter when you’re back.",
            createdAt: new Date(now - 26 * hour),
            recipients: [{ recipientId: "drew", deliveredAt: null, readAt: null }],
            attachments: [],
        },
    ];
}

async function main() {
    for (const dept of departmentSeeds) {
        await prisma.department.upsert({
            where: { id: dept.id },
            update: { name: dept.name, parentId: dept.parentId },
            create: dept,
        });
    }

    for (const user of userSeeds) {
        await prisma.user.upsert({
            where: { id: user.id },
            update: {
                name: user.name,
                email: user.email,
                emailVerified: user.emailVerified,
                title: user.title,
                bio: user.bio,
                departmentId: user.departmentId,
                role: user.role,
                isAdmin: user.isAdmin ?? false,
                notifications: user.notifications,
                online: user.online,
                avatarColor: user.avatarColor,
            },
            create: user,
        });
    }

    const messageSeeds = createMessageSeeds(Date.now());
    for (const msg of messageSeeds) {
        await prisma.message.upsert({
            where: { id: msg.id },
            update: {},
            create: {
                id: msg.id,
                senderId: msg.senderId,
                body: msg.body,
                createdAt: msg.createdAt,
                recipients: {
                    create: msg.recipients,
                },
                ...(msg.attachments.length
                    ? {
                          attachments: {
                              create: msg.attachments,
                          },
                      }
                    : {}),
            },
        });
    }

    console.log(
        `Seeded ${departmentSeeds.length} departments, ${userSeeds.length} users, and ${messageSeeds.length} messages.`,
    );
}

main()
    .catch((error) => {
        console.error("Seed failed:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
