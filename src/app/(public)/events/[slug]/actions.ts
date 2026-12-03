"use server";

import { registrationOpen } from "@/lib/events/registration-window";
import { auth } from "@/auth";
import { db } from "@/lib/db";

/**
 * Register the signed-in member for an event.
 *
 * Upserts a Registration row so submitting twice is idempotent. Returns an
 * error string rather than throwing so the client component can display it.
 */
export async function registerForEvent(
  eventId: string
): Promise<{ ok: true } | { error: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Sign in to register" };
  }

  const memberId = session.user.id;

  try {
    return await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id=${eventId} FOR UPDATE`;
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event || event.status !== "PUBLISHED" || !registrationOpen(event))
        return { error: "Registration is closed." };
      const where = { memberId_eventId: { memberId, eventId } };
      const existing = await tx.registration.findUnique({ where });
      if (existing && !existing.cancelledAt) return { ok: true as const };
      if (
        event.capacity !== null &&
        (await tx.registration.count({ where: { eventId, cancelledAt: null } })) >=
          event.capacity
      )
        return { error: "This event is full." };
      await tx.registration.upsert({
        where,
        create: { memberId, eventId },
        update: { cancelledAt: null },
      });
      return { ok: true as const };
    });
  } catch (err) {
    console.error("[registerForEvent]", err);
    return { error: "Registration failed — please try again." };
  }
}
