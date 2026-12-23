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
  { id: "executive", name: "Executive", parentId: null },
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
  notifications: boolean;
  online: boolean;
  avatarColor: AvatarTone;
}> = [
  {
    id: "maya",
    name: "Maya Chen",
    email: "maya@relay.demo",
    emailVerified: true,
    title: "Chief Executive",
    bio: "Leading the people and priorities behind Relay.",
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
    id: "admin",
    name: "Robin Parker",
    email: "admin@relay.demo",
    emailVerified: true,
    title: "Workspace Administrator",
    bio: "Keeping Relay running for everyone.",
    departmentId: "executive",
    role: Role.ADMINISTRATOR,
    notifications: true,
    online: true,
    avatarColor: "plum",
  },
];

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
        notifications: user.notifications,
        online: user.online,
        avatarColor: user.avatarColor,
      },
      create: user,
    });
  }

  console.log(`Seeded ${departmentSeeds.length} departments and ${userSeeds.length} users.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
