import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { formatEventSchedule } from "@/lib/events/date";

type EventTone = "yellow" | "teal" | "magenta";

const eventTypes: {
  number: string;
  title: string;
  description: string;
  tone: EventTone;
}[] = [
  {
    number: "01",
    title: "Community Events",
    description:
      "Spaces where people can come together, connect, learn, and take meaningful action.",
    tone: "yellow",
  },
  {
    number: "02",
    title: "Awareness & Outreach",
    description:
      "Initiatives that bring important community issues into conversation and encourage participation.",
    tone: "teal",
  },
  {
    number: "03",
    title: "Workshops & Activities",
    description:
      "Practical experiences designed to encourage learning, confidence, creativity, and collaboration.",
    tone: "magenta",
  },
];

const toneClasses: Record<
  EventTone,
  {
    number: string;
    accent: string;
  }
> = {
  yellow: {
    number: "bg-chitkaar-yellow-soft text-foreground",
    accent: "bg-chitkaar-yellow",
  },
  teal: {
    number: "bg-chitkaar-teal-soft text-foreground",
    accent: "bg-chitkaar-teal",
  },
  magenta: {
    number: "bg-chitkaar-magenta-soft text-foreground",
    accent: "bg-chitkaar-magenta",
  },
};

type PublishedEvent = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string | null;
  start_at: string | null;
  time_known: boolean;
  end_at: string | null;
  registration_status: "open" | "closed";
  capacity: number | null;
  flyer_path: string | null;
};

async function getPublishedEvents(): Promise<PublishedEvent[] | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .select(
      "id,title,slug,description,location,start_at,end_at,time_known,registration_status,capacity,flyer_path",
    )
    .eq("publication_status", "published")
    .order("start_at", {
      ascending: true,
    });

  if (error) {
    console.error("[PUBLIC EVENTS]", error);
    return null;
  }

  if (!data) {
    return [];
  }

  return data.map((event) => ({
    id: event.id,
    title: event.title,
    slug: event.slug,
    description: event.description,
    location: event.location,
    start_at: event.start_at,
    time_known: event.time_known,
    end_at: event.end_at,
    registration_status: event.registration_status,
    capacity: event.capacity,
    flyer_path: event.flyer_path,
  }));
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

export async function Events() {
  const events = await getPublishedEvents();

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="border-t border-border bg-surface py-16 sm:py-28 lg:py-32"
    >
      <div className="chitkaar-container">
        <div className="grid gap-6 sm:gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-yellow">
              Events
            </p>

            <h2
              id="events-heading"
              className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
            >
              Come together. Learn. Take action.
            </h2>
          </div>

          <p className="max-w-xl text-base leading-7 text-foreground-muted">
            Chitkaar brings people together through activities and
            initiatives that create opportunities for connection,
            learning, and community action.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-14 sm:gap-5 lg:grid-cols-3">
          {eventTypes.map((eventType) => {
            const tone = toneClasses[eventType.tone];

            return (
              <article
                key={eventType.number}
                className="group relative overflow-hidden rounded-[1.5rem] border border-border bg-background p-7 shadow-soft transition-transform duration-200 hover:-translate-y-1 sm:p-8"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1 ${tone.accent}`}
                  aria-hidden="true"
                />

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold ${tone.number}`}
                >
                  {eventType.number}
                </div>

                <h3 className="mt-7 text-2xl font-semibold tracking-tight text-foreground">
                  {eventType.title}
                </h3>

                <p className="mt-3 text-base leading-7 text-foreground-muted">
                  {eventType.description}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-10">
          {events === null ? (
            <p role="status" className="text-foreground-muted">Events are temporarily unavailable. Please try again later.</p>
          ) : events.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {events.map((event) => {
                const flyerUrl = getFlyerUrl(event.flyer_path);
                const schedule = formatEventSchedule(event.start_at, event.end_at, event.time_known);

                return (
                  <article
                    key={event.id}
                    className="overflow-hidden rounded-[1.5rem] border border-border bg-background shadow-soft"
                  >
                    {flyerUrl ? (
                      <div className="relative aspect-[16/9] overflow-hidden bg-surface-muted">
                        <Image
                          src={flyerUrl}
                          alt={`${event.title} flyer`}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    ) : null}

                    <div className="p-7 sm:p-8">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-foreground-muted">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays className="h-4 w-4" />
                          {schedule.date}
                        </span>

                        <span>
                          {schedule.time}
                        </span>
                      </div>

                      {event.location ? (
                        <div className="mt-3 inline-flex items-center gap-2 text-sm text-foreground-muted">
                          <MapPin className="h-4 w-4" />
                          {event.location}
                        </div>
                      ) : null}

                      <h3 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">
                        {event.title}
                      </h3>

                      {event.description ? (
                        <p className="mt-3 line-clamp-3 text-base leading-7 text-foreground-muted">
                          {event.description}
                        </p>
                      ) : null}

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link
                          href={`/events/${encodeURIComponent(event.slug)}`}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-chitkaar-magenta px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-chitkaar-magenta-dark"
                        >
                          View Event
                          <ArrowRight className="h-4 w-4" />
                        </Link>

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
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-border bg-background p-8 sm:p-10">
              <div className="max-w-3xl">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-teal">
                  Upcoming events
                </p>

                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  Event information will appear here.
                </h3>

                <p className="mt-4 text-base leading-7 text-foreground-muted">
                  This space is ready for verified Chitkaar events,
                  including dates, locations, descriptions, and
                  participation details as they become available.
                </p>

                <a
                  href="#contact"
                  className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-chitkaar-magenta px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-chitkaar-magenta-dark"
                >
                  Stay Connected
                </a>
              </div>
            </div>
          )}
        </div>
        <Link href="/events" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-chitkaar-magenta hover:text-chitkaar-magenta-dark">View all events <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
  );
}
