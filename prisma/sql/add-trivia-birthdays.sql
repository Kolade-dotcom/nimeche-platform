BEGIN;
-- CreateTable
CREATE TABLE "TriviaNight" (
    "date" TEXT NOT NULL,
    "winnerId" TEXT NOT NULL,
    "reward" TEXT,
    "acknowledged" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TriviaNight_pkey" PRIMARY KEY ("date")
);

-- CreateTable
CREATE TABLE "BirthdayPreference" (
    "memberId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "day" INTEGER NOT NULL,
    "publicGreeting" BOOLEAN NOT NULL DEFAULT false,
    "photo" BYTEA,

    CONSTRAINT "BirthdayPreference_pkey" PRIMARY KEY ("memberId")
);

-- AddForeignKey
ALTER TABLE "TriviaNight" ADD CONSTRAINT "TriviaNight_winnerId_fkey" FOREIGN KEY ("winnerId") REFERENCES "Member"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BirthdayPreference" ADD CONSTRAINT "BirthdayPreference_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
