import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

const publicationLabels: Record<string, string> = {
  draft: "Draft",
  review: "Review",
  approved: "Approved",
  published: "Published",
  archived: "Archived",
};

const publicationStyles: Record<string, string> = {
  draft:
    "bg-surface-muted text-foreground-muted",
  review:
    "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  approved:
    "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  published:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  archived:
    "bg-surface-muted text-foreground-muted",
};

function formatDate(value: string | null, timeKnown: boolean) {
  if (!value) return "Date not specified";
  if (!timeKnown) return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function EventsAdminPage() {
  const supabase = await createClient();

  const { data: events, error } = await supabase
    .from("events")
    .select(
      `
        id,
        title,
        slug,
        location,
        start_at,
        time_known,
        end_at,
        registration_status,
        publication_status,
        capacity,
        flyer_path,
        created_at
      `,
    )
    .order("start_at", {
      ascending: true,
    });

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-chitkaar-teal">
            Events
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Events
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-muted">
            Create, manage, publish, and monitor
            Chitkaar community events.
          </p>
        </div>

        <Link
          href="/admin/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Event
        </Link>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Unable to load events: {error.message}
        </div>
      ) : events && events.length > 0 ? (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-border bg-surface-muted/50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground-muted">
                    Event
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground-muted">
                    Date
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground-muted">
                    Registration
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground-muted">
                    Status
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground-muted">
                    Capacity
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {events.map((event) => (
                  <tr
                    key={event.id}
                    className="transition-colors hover:bg-surface-muted/30"
                  >
                    <td className="px-6 py-5">
                      <Link
                        href={`/admin/events/${event.id}`}
                        className="group block"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 rounded-xl bg-chitkaar-teal/10 p-2 text-chitkaar-teal">
                            <CalendarDays className="h-4 w-4" />
                          </div>

                          <div>
                            <p className="font-semibold text-foreground group-hover:text-chitkaar-teal">
                              {event.title}
                            </p>

                            <p className="mt-1 text-xs text-foreground-muted">
                              /events/{event.slug}
                            </p>

                            {event.location ? (
                              <p className="mt-1 text-xs text-foreground-muted">
                                {event.location}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </Link>
                    </td>

                    <td className="px-6 py-5 text-sm text-foreground-muted">
                      {formatDate(event.start_at, event.time_known)}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          event.registration_status ===
                          "open"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "bg-surface-muted text-foreground-muted"
                        }`}
                      >
                        {event.registration_status ===
                        "open"
                          ? "Open"
                          : "Closed"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          publicationStyles[
                            event.publication_status
                          ] ??
                          "bg-surface-muted text-foreground-muted"
                        }`}
                      >
                        {publicationLabels[
                          event.publication_status
                        ] ??
                          event.publication_status}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-sm text-foreground-muted">
                      {event.capacity === null
                        ? "Unlimited"
                        : event.capacity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-surface p-12 text-center">
          <CalendarDays className="mx-auto h-10 w-10 text-foreground-muted" />

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No events yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-foreground-muted">
            Create your first Chitkaar event to
            start managing registrations and
            event content.
          </p>

          <Link
            href="/admin/events/new"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background"
          >
            <Plus className="h-4 w-4" />
            Create Event
          </Link>
        </div>
      )}
    </div>
  );
}
