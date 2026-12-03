-- Keep the original internal ID so an existing event retains its registrations.
INSERT INTO "Event" ("id", "slug", "title", "kind", "summary", "startsAt", "endsAt", "location", "status", "updatedAt")
VALUES ('ordinary-meeting-2026-12-04', 'annual-general-meeting-2026-12-04', 'Annual General Meeting (AGM) and Member Platform Launch', 'MEETING',
'Join the chapter for its Annual General Meeting and the launch of the member platform. Sign in and register during the meeting. The executive team will record attendance separately.',
'2026-12-04 10:00:00', '2026-12-04 12:00:00', 'CBT Engineering Building', 'PUBLISHED', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO UPDATE SET
  "slug" = EXCLUDED."slug",
  "title" = EXCLUDED."title",
  "summary" = EXCLUDED."summary",
  "updatedAt" = CURRENT_TIMESTAMP;
