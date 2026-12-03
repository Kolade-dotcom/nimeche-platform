import Link from "next/link";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { lagosDate } from "@/lib/trivia";
import { requireMember } from "@/lib/member/session";

async function dismiss(data: FormData) {
  "use server";
  const m = await requireMember();
  await db.triviaNight.updateMany({
    where: { date: String(data.get("date")), winnerId: m.id },
    data: { acknowledged: true },
  });
  revalidatePath("/me");
}

export async function Recognition() {
  const member = await requireMember();
  const [wins, birthday] = await Promise.all([
    db.triviaNight.findMany({
      where: { winnerId: member.id, acknowledged: false },
      orderBy: { date: "desc" },
    }),
    db.birthdayPreference.findUnique({
      where: { memberId: member.id },
      select: { month: true, day: true },
    }),
  ]);
  const today = lagosDate().split("-").map(Number);
  return (
    <>
      {birthday?.month === today[1] && birthday.day === today[2] && (
        <p className="bg-primary-subtle mb-4 rounded-lg p-4">
          Happy birthday, {member.fullName}! Best wishes from the NiMechE Student Forum.
        </p>
      )}
      {wins.map((w) => (
        <section key={w.date} className="mb-4 rounded-lg border p-4">
          <h2 className="font-bold">You won Sunday Trivia!</h2>
          <p>
            {w.date}
            {w.reward && " · " + w.reward}
          </p>
          <Link className="underline" href="/me/games">
            View leaderboard
          </Link>
          <form action={dismiss}>
            <input type="hidden" name="date" value={w.date} />
            <button className="mt-2 underline">Mark as read</button>
          </form>
        </section>
      ))}
    </>
  );
}
