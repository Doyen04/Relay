ALTER TABLE "user"
ADD COLUMN "isAdmin" BOOLEAN NOT NULL DEFAULT false;

UPDATE "user"
SET "isAdmin" = true,
    "role" = 'Member'
WHERE "role" = 'Administrator';
