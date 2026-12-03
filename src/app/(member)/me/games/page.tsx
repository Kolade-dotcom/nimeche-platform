import Link from "next/link";
import { requireMember } from "@/lib/member/session";
import { lagosDate, triviaHistory, standings } from "@/lib/trivia";

export default async function Games({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  await requireMember();
  const nights = await triviaHistory();
  const months = [
    ...new Set([lagosDate().slice(0, 7), ...nights.map((n) => n.date.slice(0, 7))]),
  ];
  const selected = (await searchParams).month;
  const period =
    selected === "all"
      ? ""
      : selected && months.includes(selected)
        ? selected
        : months[0];
  const ranked = standings(nights, period);
  return (
    <section className="space-y-6">
      <header className="bg-band rounded-xl p-6 text-white">
        <h1 className="font-heading text-3xl font-bold">Sunday Trivia</h1>
        <p>
          Join the chapter’s Sunday game on WhatsApp. Each night you win counts towards
          the monthly title.
        </p>
      </header>
      <h2 className="font-heading text-xl font-bold">Leaderboard</h2>
      <nav aria-label="Leaderboard period" className="flex flex-wrap gap-3">
        {[...months, "all"].map((m) => (
          <Link
            aria-current={m === (period || "all") ? "page" : undefined}
            className="rounded border px-3 py-2 aria-[current=page]:font-bold"
            key={m}
            href={`?month=${m}`}
          >
            {m === "all" ? "All time" : m}
          </Link>
        ))}
      </nav>
      {ranked.length ? (
        <>
          <p className="bg-primary-subtle rounded-lg p-4">
            <strong>{period ? "Monthly leaders" : "All-time leaders"}</strong> ·{" "}
            {ranked
              .filter((r) => r.wins === ranked[0].wins)
              .map((r) => r.name)
              .join(" and ")}
          </p>
          <ul>
            {ranked.map((r) => (
              <li className="flex justify-between border-b py-3" key={r.id}>
                <span>{r.name}</span>
                <strong>
                  {r.wins} {r.wins === 1 ? "win" : "wins"}
                </strong>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>Results will appear once an executive publishes a winner.</p>
      )}
      <h2 className="font-heading text-xl font-bold">Game nights and rewards</h2>
      {nights
        .filter((n) => n.date.startsWith(period))
        .map((n) => (
          <p key={n.date}>
            {n.date} · {n.winner.fullName}
            {n.reward && " · " + n.reward}
          </p>
        ))}
    </section>
  );
}
