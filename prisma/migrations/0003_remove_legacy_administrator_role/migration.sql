ALTER TABLE "user" ALTER COLUMN "role" DROP DEFAULT;

ALTER TYPE "Role" RENAME TO "Role_legacy";
CREATE TYPE "Role" AS ENUM ('Top head', 'Department head', 'Member');

ALTER TABLE "user"
ALTER COLUMN "role" TYPE "Role"
USING (
    CASE "role"::text
        WHEN 'Administrator' THEN 'Member'
        ELSE "role"::text
    END
)::"Role";

ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'Member';
DROP TYPE "Role_legacy";
