import { requireRole, EXECUTIVE_DASHBOARD_ROLES } from "@/lib/auth/roles";
import { db } from "@/lib/db";
import { lagosDate } from "@/lib/trivia";

export default async function Birthdays() {
  await requireRole(EXECUTIVE_DASHBOARD_ROLES);
  const month = Number(lagosDate().slice(5, 7));
  const rows = await db.birthdayPreference.findMany({
    where: { month, publicGreeting: true },
    orderBy: { day: "asc" },
    select: { day: true, member: { select: { id: true, fullName: true } } },
  });
  const photos = await db.birthdayPreference.findMany({
    where: { month, publicGreeting: true, photo: { not: null } },
    select: { memberId: true },
  });
  const ids = new Set(photos.map((r) => r.memberId));
  return (
    <section className="space-y-4">
      <h1 className="font-heading text-3xl font-bold">Birthdays this month</h1>
      <p>These members have agreed to a chapter WhatsApp greeting.</p>
      {rows.length === 0 && <p>No public birthdays this month.</p>}
      {rows.map((r) => (
        <article className="border-b py-3" key={r.member.id}>
          <strong>
            {r.day}/{month} · {r.member.fullName}
          </strong>
          {ids.has(r.member.id) && (
            <a className="ml-3 underline" href={`/api/birthday-photo/${r.member.id}`}>
              Open approved photo
            </a>
          )}
        </article>
      ))}
    </section>
  );
}
