export function registrationOpen(
  event: { startsAt: Date; endsAt: Date | null; kind: string },
  now = new Date()
) {
  if (event.endsAt) return event.endsAt >= now;
  if (event.startsAt >= now) return true;
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" });
  return event.kind === "MEETING" && date.format(event.startsAt) === date.format(now);
}
