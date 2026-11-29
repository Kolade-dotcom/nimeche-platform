import { Suspense } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { auth } from "@/auth";
import {
  ArrowRightIcon,
  AwardIcon,
  BriefcaseIcon,
  ChevronRightIcon,
  SparklesIcon,
} from "lucide-react";

import { CertificateCard } from "@/components/certificate-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getUpcomingPublicEvents } from "@/lib/events/queries";
import { getPublishedAlbums } from "@/lib/gallery/queries";
import { EventKind } from "@prisma/client";

const KIND_LABELS: Record<EventKind, string> = {
  PLANT_VISIT: "Plant visit",
  TRAINING: "Training",
  LECTURE: "Lecture",
  CAREERS: "Careers",
  COMPETITION: "Competition",
  MEETING: "Meeting",
};

const FEATURES = [
  {
    icon: AwardIcon,
    title: "Certificates that verify",
    body: "Finish a programme and the certificate arrives. It carries a code, and anyone holding that code can confirm it in one tap without making an account.",
  },
  {
    icon: SparklesIcon,
    title: "A skill record you did not fill in",
    body: "Attend a CAD clinic, work on a build, present at a review. The platform works out what you have practised and keeps the record for you.",
  },
  {
    icon: BriefcaseIcon,
    title: "Internships and competitions",
    body: "Openings from partner firms and the NSE Oyo branch, posted here first, filtered to your department and level.",
  },
];

const STEPS = [
  {
    title: "Join",
    body: "Use your Tech-U email and matric number to apply.",
  },
  {
    title: "Attend",
    body: "Register for an event from your phone. We check you in at the door.",
  },
  {
    title: "Complete",
    body: "Finish the programme and your certificate is issued automatically.",
  },
  {
    title: "Keep it",
    body: "It stays in your record after you graduate, and the code keeps working.",
  },
];

export default async function HomePage() {
  const session = await auth();

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="home-hero mx-auto w-full max-w-[1180px] px-4 py-12 sm:px-7 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.86fr)] lg:gap-14">
          <div className="flex flex-col gap-5">
            <span className="text-muted-foreground text-[11px] font-semibold tracking-[0.09em] uppercase">
              NiMechE-SF &middot; Tech-U student branch
            </span>
            <h1 className="max-w-[20ch] text-[28px] font-bold sm:text-[38px]">
              Build your engineering record at Tech-U.
            </h1>
            <p className="text-muted-foreground max-w-[60ch] text-base/relaxed sm:text-[17px]">
              We run plant visits, workshops and competitions for mechanical and
              mechatronics students at Tech-U. Every one you attend is recorded, and the
              certificate you earn carries a code an employer can check.
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={session?.user ? "/me" : "/join"}>
                  {session?.user ? "Go to your dashboard" : "Join NiMechE-SF"}{" "}
                  <ArrowRightIcon />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/events">Explore events</Link>
              </Button>
            </div>
            <p className="text-muted-foreground text-[13px]">
              Open to every Mechanical and Mechatronics student. Sign up takes about a
              minute.
            </p>
          </div>

          <CertificateCard title="Computer-aided design" code="NM-7K4Q-2X9B"
            details={<div><dt className="text-xs text-[#c1ddcd]">Awarded for</dt><dd>Completing the chapter’s CAD workshop</dd></div>}
          />
        </div>
      </section>

      {/* ------------------------------------------------------ features */}
      <section className="mx-auto w-full max-w-[1180px] px-4 py-12 sm:px-7 lg:py-16">
        <div className="mb-7 flex max-w-[56ch] flex-col gap-3">
          <h2 className="text-[22px] font-bold sm:text-[28px]">Your membership</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Card key={title}>
              <CardHeader>
                <span className="bg-primary-subtle text-primary-text mb-2 flex size-10 items-center justify-center rounded-md">
                  <Icon className="size-5" />
                </span>
                <CardTitle>{title}</CardTitle>
                <CardDescription className="leading-relaxed">{body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------- how it works */}
      <section className="bg-surface-sunken">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-12 sm:px-7 lg:py-16">
          <h2 className="mb-7 text-[22px] font-bold sm:text-[28px]">How it works</h2>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-2">
                <span className="bg-primary font-heading text-primary-foreground flex size-7 items-center justify-center rounded-full text-[13px] font-bold">
                  {index + 1}
                </span>
                <h3 className="text-base font-bold">{step.title}</h3>
                <p className="text-muted-foreground text-sm/relaxed">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------------- events */}
      <section className="mx-auto w-full max-w-[1180px] px-4 py-12 sm:px-7 lg:py-16">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[22px] font-bold sm:text-[28px]">Coming up</h2>
          <Link
            href="/events"
            className="flex items-center gap-1 text-[15px] font-semibold"
          >
            All events <ChevronRightIcon className="size-4" />
          </Link>
        </div>

        <Suspense fallback={<p role="status">Loading upcoming events…</p>}>
          <UpcomingEvents />
        </Suspense>
      </section>

      {/* ------------------------------------------------------- gallery */}
      <section className="mx-auto w-full max-w-[1180px] px-4 pb-12 sm:px-7 lg:pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-[22px] font-bold sm:text-[28px]">From the gallery</h2>
            <p className="text-muted-foreground">
              Photographs and video from every event, project and competition we run.
            </p>
          </div>
          <Link
            href="/gallery"
            className="flex items-center gap-1 text-[15px] font-semibold"
          >
            Browse gallery <ChevronRightIcon className="size-4" />
          </Link>
        </div>

        {/*
          Fixed rows, and the tiles fill their cell rather than declaring an
          aspect ratio of their own. A tile that does both overflows its
          section, which is exactly what went wrong in the design once.
        */}
        <Suspense fallback={<p role="status">Loading gallery albums…</p>}>
          <GalleryPreview />
        </Suspense>
      </section>

      {/* ----------------------------------------------------- verify CTA */}
      <section className="mx-auto w-full max-w-[1180px] px-4 pb-14 sm:px-7">
        <div className="bg-band flex flex-wrap items-center justify-between gap-5 rounded-2xl px-6 py-8 text-white sm:px-9">
          <div className="flex max-w-[52ch] flex-col gap-2">
            <h2 className="font-heading text-xl font-bold text-white">
              Hiring one of our members?
            </h2>
            <p className="text-white/90">
              Every certificate we issue has a code on it. Enter the code and you will see
              what the holder completed, when, and who signed it off. No account needed.
            </p>
          </div>
          <Link
            href="/verify"
            className="rounded-md bg-white/15 px-3.5 py-2 font-mono text-[13px] tracking-[0.06em] text-white"
          >
            nimeche-aatu.vercel.app/verify
          </Link>
        </div>
      </section>
    </>
  );
}

async function UpcomingEvents() {
  const upcoming = await getUpcomingPublicEvents(3).catch((error: unknown) => {
    console.error(
      "Homepage upcoming query failed",
      error instanceof Error ? error.name : "Unknown error"
    );
    return null;
  });
  if (!upcoming)
    return (
      <p className="text-muted-foreground">
        Upcoming events are temporarily unavailable. Please check again shortly.
      </p>
    );
  return upcoming.length === 0 ? (
    <p className="text-muted-foreground">No events published yet. Check back soon.</p>
  ) : (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {upcoming.map((event) => (
        <li key={event.id}>
          <Link
            href={`/events/${event.slug}`}
            className="border-border bg-surface shadow-e1 hover:bg-muted flex h-full items-start gap-4 rounded-lg border p-5 transition-colors"
          >
            <div className="bg-primary text-primary-foreground w-13 shrink-0 rounded-md py-2 text-center">
              <div className="font-heading text-lg leading-none font-bold">
                {format(event.startsAt, "dd")}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold tracking-[0.08em]">
                {format(event.startsAt, "MMM").toUpperCase()}
              </div>
            </div>
            <span className="flex min-w-0 flex-col gap-2">
              <Badge>{KIND_LABELS[event.kind]}</Badge>
              <span className="font-heading text-base font-bold">{event.title}</span>
              <span className="text-muted-foreground text-sm">
                {event.mode === "ONLINE"
                  ? "Online"
                  : (event.location ?? "Location to be announced")}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function GalleryPreview() {
  const albums = await getPublishedAlbums(3).catch((error: unknown) => {
    console.error(
      "Homepage albums query failed",
      error instanceof Error ? error.name : "Unknown error"
    );
    return null;
  });
  if (!albums)
    return (
      <p className="text-muted-foreground">
        Gallery albums are temporarily unavailable. Please check again shortly.
      </p>
    );
  return albums.length === 0 ? (
    <p className="text-muted-foreground">No albums have been published yet.</p>
  ) : (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {albums.map((album) => (
        <li key={album.id}>
          <Link
            href={`/gallery/${album.slug}`}
            className="border-border bg-surface hover:bg-muted block rounded-lg border p-5 transition-colors"
          >
            <span className="font-heading font-bold">{album.title}</span>
            <span className="text-muted-foreground mt-2 block text-sm">
              {album._count.items} {album._count.items === 1 ? "photo" : "photos"}
              {album.eventTitle ? ` · ${album.eventTitle}` : ""}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
