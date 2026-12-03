import { requireRole, EXECUTIVE_DASHBOARD_ROLES } from "@/lib/auth/roles";
import { lagosDate, triviaHistory, standings } from "@/lib/trivia";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

async function publish(data: FormData) {
  "use server";
  await requireRole(EXECUTIVE_DASHBOARD_ROLES);
  const date = String(data.get("date"));
  const winnerId = String(data.get("winner"));
  const reward = String(data.get("reward") || "").trim() || null;
  const parsed = new Date(date + "T12:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(+parsed) ||
    parsed.toISOString().slice(0, 10) !== date ||
    date > lagosDate() ||
    (reward?.length ?? 0) > 160 ||
    !(await db.member.count({ where: { id: winnerId } }))
  )
    redirect("/exco/games?status=invalid");
  await db.$executeRaw`INSERT INTO "TriviaNight" ("date", "winnerId", "reward") VALUES (${date}, ${winnerId}, ${reward})
    ON CONFLICT ("date") DO UPDATE SET "winnerId" = EXCLUDED."winnerId", "reward" = EXCLUDED."reward",
    "acknowledged" = "TriviaNight"."acknowledged" AND "TriviaNight"."winnerId" = EXCLUDED."winnerId"`;
  revalidatePath("/me/games");
  revalidatePath("/me");
  redirect("/exco/games?status=saved");
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole(EXECUTIVE_DASHBOARD_ROLES);
  const [members, nights, params] = await Promise.all([
    db.member.findMany({
      select: { id: true, fullName: true, matricNo: true },
      orderBy: { fullName: "asc" },
    }),
    triviaHistory(),
    searchParams,
  ]);
  const month = nights[0]?.date.slice(0, 7) ?? lagosDate().slice(0, 7);
  const leaders = standings(nights, month);
  const share =
    nights[0] &&
    `Sunday Trivia · ${nights[0].date}\nCongratulations to ${nights[0].winner.fullName}!${nights[0].reward ? " Reward: " + nights[0].reward : ""}\nLeading for ${month}: ${leaders
      .filter((row) => row.wins === leaders[0].wins)
      .map((row) => row.name)
      .join(" and ")} (${leaders[0].wins} wins).`;
  return (
    <section className="space-y-6">
      <h1 className="font-heading text-3xl font-bold">Trivia nights</h1>
      <p>Publish the winner after each game. Use the same date to correct a result.</p>
      {params.status && (
        <p role="status">
          {params.status === "saved"
            ? "Result published."
            : "Check the date, winner and reward."}
        </p>
      )}
      <form action={publish} className="grid max-w-lg gap-4">
        <label>
          Game date
          <input
            className="block w-full rounded-md border p-2"
            name="date"
            type="date"
            required
            max={lagosDate()}
          />
        </label>
        <label>
          Winner
          <select
            className="bg-background block w-full rounded-md border p-2"
            name="winner"
            required
            defaultValue=""
          >
            <option value="">Select a member</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fullName} · {m.matricNo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Reward (optional)
          <input
            className="block w-full rounded-md border p-2"
            name="reward"
            maxLength={160}
          />
        </label>
        <Button>Publish result</Button>
      </form>
      {share && (
        <a
          className="inline-block underline"
          href={`https://wa.me/?text=${encodeURIComponent(share)}`}
          target="_blank"
          rel="noreferrer"
        >
          Share latest recognition on WhatsApp
        </a>
      )}
      <h2 className="font-semibold">Published results</h2>
      {nights.map((n) => (
        <p key={n.date}>
          {n.date} · {n.winner.fullName} {n.reward && " · " + n.reward}
        </p>
      ))}
    </section>
  );
}
