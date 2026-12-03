import { db } from "@/lib/db";

export function lagosDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function triviaHistory() {
  return db.triviaNight.findMany({
    orderBy: { date: "desc" },
    select: {
      date: true,
      reward: true,
      winner: { select: { id: true, fullName: true } },
    },
  });
}

export function standings(
  nights: Awaited<ReturnType<typeof triviaHistory>>,
  month: string
) {
  const totals = new Map<string, { id: string; name: string; wins: number }>();
  for (const { date, winner } of nights) {
    if (!date.startsWith(month)) continue;
    const row = totals.get(winner.id) ?? {
      id: winner.id,
      name: winner.fullName,
      wins: 0,
    };
    row.wins++;
    totals.set(winner.id, row);
  }
  return [...totals.values()].sort(
    (a, b) => b.wins - a.wins || a.name.localeCompare(b.name)
  );
}
