BEGIN;
CREATE TABLE IF NOT EXISTS "SiteFeedback" (
  "id" TEXT PRIMARY KEY,
  "category" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "page" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "SiteFeedback_createdAt_idx" ON "SiteFeedback" ("createdAt");
COMMIT;
