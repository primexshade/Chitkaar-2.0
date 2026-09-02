import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  QrCode,
} from "lucide-react";

import { SiteHeader } from "@/components/layout/site-header";
import { createClient } from "@/lib/supabase/server";

type PublishedEvent = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string | null;
  start_at: string;
  end_at: string | null;
  registration_status: "open" | "closed";
  capacity: number | null;
  flyer_path: string | null;
};

function formatEventDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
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

async function getPublishedEvents(): Promise<PublishedEvent[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .select(
      "id,title,slug,description,location,start_at,end_at,registration_status,capacity,flyer_path",
    )
    .eq("publication_status", "published")
    .order("start_at", {
      ascending: true,
    });

  if (error) {
    console.error("[PUBLIC EVENTS PAGE]", error);
    return [];
  }

  return data ?? [];
}

export const metadata = {
  title: "Events | Chitkaar",
  description:
    "Discover upcoming events, activities, and opportunities to participate with Chitkaar.",
};

export default async function EventsPage() {
  const events = await getPublishedEvents();

  return (
    <>
      <SiteHeader />

      <main>
        <section className="border-b border-border bg-background py-20 sm:py-24 lg:py-28">
          <div className="chitkaar-container">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-yellow">
                Chitkaar Events
              </p>

              <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Come together. Learn. Take action.
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg">
                Discover verified Chitkaar events and find opportunities to
                participate, connect, and contribute to the community.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="events-list-heading"
          className="bg-surface py-16 sm:py-20 lg:py-24"
        >
          <div className="chitkaar-container">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-chitkaar-teal">
                  Upcoming & published
                </p>

                <h2
                  id="events-list-heading"
                  className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                >
                  Events at Chitkaar
                </h2>
              </div>

              <p className="max-w-md text-sm leading-6 text-foreground-muted">
                Event information shown here comes directly from Chitkaar&apos;s
                published event records.
              </p>
            </div>

            {events.length > 0 ? (
              <div className="mt-10 grid gap-6 lg:grid-cols-2">
                {events.map((event) => {
                  const flyerUrl = getFlyerUrl(event.flyer_path);

                  return (
                    <article
                      key={event.id}
                      className="group overflow-hidden rounded-[1.5rem] border border-border bg-background shadow-soft transition-transform duration-200 hover:-translate-y-1"
                    >
                      {flyerUrl ? (
                        <div className="relative aspect-[16/9] overflow-hidden bg-surface-muted">
                          <Image
                            src={flyerUrl}
                            alt={`${event.title} flyer`}
                            fill
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[16/9] items-center justify-center bg-surface-muted">
                          <div className="text-center">
                            <CalendarDays className="mx-auto h-10 w-10 text-foreground-muted" />

                            <p className="mt-3 text-sm font-medium text-foreground-muted">
                              Event flyer not available
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="p-7 sm:p-8">
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground-muted">
                          <span className="inline-flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 shrink-0" />
                            {formatEventDate(event.start_at)}
                          </span>

                          <span>
                            {formatEventTime(event.start_at)}
                            {event.end_at
                              ? ` – ${formatEventTime(event.end_at)}`
                              : ""}
                          </span>
                        </div>

                        {event.location ? (
                          <div className="mt-3 flex items-start gap-2 text-sm text-foreground-muted">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{event.location}</span>
                          </div>
                        ) : null}

                        <h3 className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                          {event.title}
                        </h3>

                        {event.description ? (
                          <p className="mt-3 line-clamp-3 text-base leading-7 text-foreground-muted">
                            {event.description}
                          </p>
                        ) : null}

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          <Link
                            href={`/events/${event.slug}`}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-chitkaar-magenta px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-chitkaar-magenta-dark"
                          >
                            View Event
                            <ArrowRight className="h-4 w-4" />
                          </Link>

                          {event.registration_status === "open" ? (
                            <Link
                              href={`/events/${event.slug}/register`}
                              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong px-5 py-3 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-surface-muted"
                            >
                              Register
                            </Link>
                          ) : null}

                          <span
                            className={
                              event.registration_status === "open"
                                ? "rounded-full bg-chitkaar-teal-soft px-3 py-1.5 text-xs font-semibold text-foreground"
                                : "rounded-full bg-surface-muted px-3 py-1.5 text-xs font-semibold text-foreground-muted"
                            }
                          >
                            {event.registration_status === "open"
                              ? "Registration Open"
                              : "Registration Closed"}
                          </span>
                        </div>

                        <div className="mt-5 flex items-center gap-2 text-xs text-foreground-muted">
                          <QrCode className="h-4 w-4" />
                          Registration QR available from the event page.
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-10 rounded-[1.5rem] border border-border bg-background p-8 sm:p-10 lg:p-12">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-chitkaar-teal">
                    No published events
                  </p>

                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    There are no published events right now.
                  </h3>

                  <p className="mt-4 text-base leading-7 text-foreground-muted">
                    When Chitkaar publishes an event, its verified details
                    will appear here.
                  </p>

                  <Link
                    href="/"
                    className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-chitkaar-magenta px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-chitkaar-magenta-dark"
                  >
                    Back to Chitkaar
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}