import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getEventBySlug } from "@/lib/events/queries";
import { Button } from "@/components/ui/button";
import { registerForEvent } from "../actions";
import { registrationOpen } from "@/lib/events/registration-window";

export default async function Register({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();
  const session = await auth();
  const path = `/events/${encodeURIComponent(slug)}/register`;
  if (!session?.user?.id) redirect(`/sign-in?next=${encodeURIComponent(path)}`);
  const existing = await db.registration.findUnique({
    where: { memberId_eventId: { memberId: session.user.id, eventId: event.id } },
  });
  const id = event.id;
  async function submit() {
    "use server";
    const result = await registerForEvent(id);
    redirect(
      "error" in result ? path + "?error=" + encodeURIComponent(result.error) : path
    );
  }
  return (
    <main className="mx-auto grid max-w-lg gap-5 px-4 py-12">
      <h1 className="font-heading text-3xl font-bold">{event.title}</h1>
      {existing && !existing.cancelledAt ? (
        <>
          <p>You’re registered. The chapter will record attendance at the event.</p>
          <Link href="/me/events" className="underline">
            My events
          </Link>
        </>
      ) : registrationOpen(event) ? (
        <form action={submit}>
          {(await searchParams).error && (
            <p role="alert">
              Registration couldn’t be completed. Check availability and try again.
            </p>
          )}
          <Button>Confirm my registration</Button>
        </form>
      ) : (
        <p>Registration has closed.</p>
      )}
    </main>
  );
}
