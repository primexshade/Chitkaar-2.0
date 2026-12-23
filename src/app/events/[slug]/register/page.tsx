import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { notFound } from "next/navigation";

import { EventRegistrationForm } from "@/components/events/event-registration-form";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { createClient } from "@/lib/supabase/server";
import { formatEventSchedule } from "@/lib/events/date";

type EventRecord = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string | null;
  start_at: string | null;
  time_known: boolean;
  end_at: string | null;
  registration_status: "open" | "closed";
};

async function getEvent(slug: string): Promise<EventRecord | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .select(
      "id,title,slug,description,location,start_at,end_at,time_known,registration_status",
    )
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();

  if (error) {
    console.error("[PUBLIC EVENT REGISTRATION PAGE]", error);
    throw new Error("Unable to load event registration.");
  }

  return data;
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
      title: "Event Registration | Chitkaar",
      description:
        "Register for a Chitkaar community event.",
    };
  }

  return {
    title: `Register for ${event.title} | Chitkaar`,
    description:
      event.description ??
      `Register for ${event.title}, a Chitkaar community event.`,
  };
}

export default async function EventRegistrationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEvent(slug);

  if (!event) {
    notFound();
  }

  const isRegistrationOpen =
    event.registration_status === "open";
  const schedule = formatEventSchedule(event.start_at, event.end_at, event.time_known);

  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a>
      <SiteHeader />

      <main id="main-content">
        <section className="border-b border-border bg-background py-12 sm:py-16 lg:py-20">
          <div className="chitkaar-container">
            <Link
              href={`/events/${encodeURIComponent(event.slug)}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to event
            </Link>

            <div className="mx-auto mt-10 max-w-4xl">
              <div className="text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-chitkaar-yellow">
                  Chitkaar Event
                </p>

                <h1 className="mt-4 break-words text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                  Register for {event.title}
                </h1>

                {event.description ? (
                  <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg">
                    {event.description}
                  </p>
                ) : null}
              </div>

              <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
                <aside className="rounded-[1.5rem] border border-border bg-surface p-6 shadow-soft sm:p-7">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-chitkaar-teal">
                    Event information
                  </p>

                  <div className="mt-6 space-y-5">
                    <div className="flex items-start gap-3">
                      <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-chitkaar-teal" />

                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Date & time
                        </p>

                        <p className="mt-1 text-sm leading-6 text-foreground-muted">
                          {schedule.date}
                          <br />
                          {schedule.time}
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

                  <div className="mt-7 rounded-xl border border-border bg-background p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">
                      Registration status
                    </p>

                    <p
                      className={
                        isRegistrationOpen
                          ? "mt-2 text-sm font-semibold text-chitkaar-teal"
                          : "mt-2 text-sm font-semibold text-foreground-muted"
                      }
                    >
                      {isRegistrationOpen
                        ? "Registration is open"
                        : "Registration is closed"}
                    </p>
                  </div>
                </aside>

                <div className="rounded-[1.5rem] border border-border bg-background p-6 shadow-soft sm:p-8">
                  {isRegistrationOpen ? (
                    <>
                      <div className="mb-7">
                        <h2 className="text-2xl font-bold tracking-tight text-foreground">
                          Your details
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-foreground-muted">
                          Fill in your details below to register
                          for this event.
                        </p>
                      </div>

                      <EventRegistrationForm
                        slug={event.slug}
                        eventTitle={event.title}
                      />
                    </>
                  ) : (
                    <div
                      className="flex min-h-72 items-center justify-center text-center"
                      role="status"
                    >
                      <div className="max-w-md">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted">
                          <CalendarDays className="h-6 w-6 text-foreground-muted" />
                        </div>

                        <h2 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
                          Registration is closed
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-foreground-muted">
                          Registration for this event is not
                          currently available.
                        </p>

                        <Link
                          href={`/events/${encodeURIComponent(event.slug)}`}
                          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-border-strong px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                        >
                          Return to event
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
