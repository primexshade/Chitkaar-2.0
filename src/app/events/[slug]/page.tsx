import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, QrCode } from "lucide-react";

import { SiteHeader } from "@/components/layout/site-header";
import { createClient } from "@/lib/supabase/server";

type EventRecord = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string;
  location: string | null;
  start_at: string;
  end_at: string | null;
  registration_status: "open" | "closed";
  capacity: number | null;
  flyer_path: string | null;
};

async function getEvent(slug: string): Promise<EventRecord | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .select(
      "id,title,slug,description,content,location,start_at,end_at,registration_status,capacity,flyer_path",
    )
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();

  if (error) {
    console.error("[PUBLIC EVENT]", error);
    return null;
  }

  return data;
}

function formatEventDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function formatEventTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function getFlyerUrl(path: string | null) {
  if (!path) {
    return null;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    return null;
  }

  return `${supabaseUrl}/storage/v1/object/public/event-flyers/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

function getRegistrationUrl(slug: string) {
  return `/events/${slug}/register`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);

  if (!event) {
    return {
      title: "Event Not Found | Chitkaar",
      description: "The requested Chitkaar event could not be found.",
    };
  }

  return {
    title: `${event.title} | Chitkaar Events`,
    description:
      event.description ??
      `Learn more about ${event.title}, a published Chitkaar event.`,
  };
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEvent(slug);

  if (!event) {
    notFound();
  }

  const flyerUrl = getFlyerUrl(event.flyer_path);
  const registrationUrl = getRegistrationUrl(event.slug);
  const isRegistrationOpen = event.registration_status === "open";

  return (
    <>
      <SiteHeader />

      <main>
        <section className="border-b border-border bg-background py-12 sm:py-16 lg:py-20">
          <div className="chitkaar-container">
            <Link
              href="/events"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border-strong px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              All Events
            </Link>

            <div className="mt-10 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16">
              <div className="overflow-hidden rounded-[1.5rem] border border-border bg-surface-muted shadow-soft">
                {flyerUrl ? (
                  <div className="relative aspect-[16/10]">
                    <Image
                      src={flyerUrl}
                      alt={`${event.title} flyer`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                      unoptimized
                      priority
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center px-8 text-center">
                    <div>
                      <CalendarDays className="mx-auto h-12 w-12 text-foreground-muted" />
                      <p className="mt-4 text-sm font-medium text-foreground-muted">
                        Event flyer not available
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-chitkaar-yellow">
                  Chitkaar Event
                </p>

                <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                  {event.title}
                </h1>

                {event.description ? (
                  <p className="mt-6 text-lg leading-8 text-foreground-muted">
                    {event.description}
                  </p>
                ) : null}

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-chitkaar-teal" />

                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Date & time
                      </p>

                      <p className="mt-1 text-sm leading-6 text-foreground-muted">
                        {formatEventDate(event.start_at)}
                        <br />
                        {formatEventTime(event.start_at)}
                        {event.end_at
                          ? ` – ${formatEventTime(event.end_at)}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  {event.location ? (
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-chitkaar-magenta" />

                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Location
                        </p>

                        <p className="mt-1 text-sm leading-6 text-foreground-muted">
                          {event.location}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="mt-8 rounded-[1.25rem] border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Registration
                      </p>

                      <p className="mt-1 text-sm text-foreground-muted">
                        {isRegistrationOpen
                          ? "Registration is currently open."
                          : "Registration is currently closed."}
                      </p>
                    </div>

                    <span
                      className={
                        isRegistrationOpen
                          ? "rounded-full bg-chitkaar-teal-soft px-3 py-1.5 text-xs font-semibold text-foreground"
                          : "rounded-full bg-surface-muted px-3 py-1.5 text-xs font-semibold text-foreground-muted"
                      }
                    >
                      {isRegistrationOpen
                        ? "Registration Open"
                        : "Registration Closed"}
                    </span>
                  </div>

                  {event.capacity !== null ? (
                    <p className="mt-3 text-xs text-foreground-muted">
                      Capacity: {event.capacity}
                    </p>
                  ) : null}

                  {isRegistrationOpen ? (
                    <Link
                      href={registrationUrl}
                      className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-chitkaar-magenta px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-chitkaar-magenta-dark"
                    >
                      Register for this event
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-surface py-16 sm:py-20 lg:py-24">
          <div className="chitkaar-container">
            <div className="grid gap-12 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-16">
              <article className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-chitkaar-teal">
                  About the event
                </p>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Event details
                </h2>

                <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-foreground-muted">
                  {event.content || event.description || "Event details will be shared by Chitkaar."}
                </div>
              </article>

              <aside className="rounded-[1.5rem] border border-border bg-background p-6 shadow-soft sm:p-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-chitkaar-yellow-soft">
                    <QrCode className="h-5 w-5 text-foreground" />
                  </div>

                  <div>
                    <h2 className="font-semibold text-foreground">
                      Registration QR
                    </h2>

                    <p className="text-xs text-foreground-muted">
                      Scan to open registration
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex aspect-square items-center justify-center rounded-xl border border-border bg-white p-5">
                  <div className="text-center">
                    <QrCode className="mx-auto h-20 w-20 text-foreground" />

                    <p className="mt-4 text-xs leading-5 text-foreground-muted">
                      QR code is available from the event registration page.
                    </p>
                  </div>
                </div>

                {isRegistrationOpen ? (
                  <Link
                    href={registrationUrl}
                    className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border-strong px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                  >
                    Open Registration
                  </Link>
                ) : null}
              </aside>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}