import { requireRole, EXECUTIVE_DASHBOARD_ROLES } from "@/lib/auth/roles";
import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireRole(EXECUTIVE_DASHBOARD_ROLES);
  const r = await db.birthdayPreference.findFirst({
    where: { memberId: (await params).id, publicGreeting: true },
    select: { photo: true },
  });
  return new Response(r?.photo ? new Uint8Array(r.photo) : null, {
    status: r?.photo ? 200 : 404,
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store" },
  });
}
