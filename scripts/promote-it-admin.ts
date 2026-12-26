import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL or DATABASE_URL_UNPOOLED is required.");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
    const email = process.argv[2]?.trim().toLowerCase();
    if (!email) {
        throw new Error("Usage: pnpm exec tsx scripts/promote-it-admin.ts <verified-email>");
    }

    const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, emailVerified: true },
    });
    if (!user) {
        throw new Error(`No account found for ${email}. Sign up first.`);
    }
    if (!user.emailVerified) {
        throw new Error(`Verify ${email} before granting administrator access.`);
    }

    const department = await prisma.department.findUnique({ where: { name: "IT" } });
    if (!department) {
        throw new Error("The IT department does not exist. Load the church departments first.");
    }

    await prisma.user.update({
        where: { id: user.id },
        data: { departmentId: department.id, role: "MEMBER", isAdmin: true },
    });

    console.log(`${user.name} (${user.email}) is now an IT member with admin dashboard access.`);
}

main()
    .catch((error) => {
        console.error("Could not promote IT administrator:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
