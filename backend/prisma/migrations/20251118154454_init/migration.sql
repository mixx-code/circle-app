-- AlterTable
ALTER TABLE "Replies" ALTER COLUMN "image" SET DEFAULT '';

-- AlterTable
ALTER TABLE "Threads" ALTER COLUMN "image" SET DEFAULT '',
ALTER COLUMN "number_of_replies" SET DEFAULT 0;
