import Link from "next/link";
import { ArrowRight, CalendarDays, FolderKanban, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatEventSchedule } from "@/lib/events/date";

function upcomingEvents<T extends { start_at: string | null }>(events: T[]) {
  const now = Date.now();
  return events.filter((event) => event.start_at !== null && new Date(event.start_at).getTime() >= now).slice(0, 5);
}

export default async function AdminPage() {
  const supabase = await createClient();
  const [eventsResult, programsResult] = await Promise.all([
    supabase.from("events").select("id,title,start_at,time_known,publication_status").order("start_at", { ascending: true }),
    supabase.from("programs").select("id,title,status,updated_at").order("updated_at", { ascending: false }),
  ]);
  const events = eventsResult.data ?? [];
  const programs = programsResult.data ?? [];
  const upcoming = upcomingEvents(events);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div><p className="text-sm font-semibold text-chitkaar-teal-dark dark:text-chitkaar-teal">Chitkaar administration</p><h1 className="mt-2 text-3xl font-bold text-foreground">Dashboard</h1><p className="mt-2 text-sm text-foreground-muted">Your events and programs at a glance.</p></div>
        <Link href="/admin/events/new" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-chitkaar-magenta px-4 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark"><Plus className="h-4 w-4" /> New event</Link>
      </div>
      <section aria-label="Overview" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Events" value={eventsResult.error ? null : events.length} icon={CalendarDays} />
        <Metric label="Published events" value={eventsResult.error ? null : events.filter((event) => event.publication_status === "published").length} icon={CalendarDays} />
        <Metric label="Programs" value={programsResult.error ? null : programs.length} icon={FolderKanban} />
        <Metric label="Published programs" value={programsResult.error ? null : programs.filter((program) => program.status === "published").length} icon={FolderKanban} />
      </section>
      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="upcoming-heading">
          <div className="flex items-center justify-between border-b border-border pb-4"><h2 id="upcoming-heading" className="text-lg font-semibold">Upcoming events</h2><Link href="/admin/events" className="inline-flex items-center gap-1 text-sm font-semibold text-chitkaar-magenta">View all <ArrowRight className="h-4 w-4" /></Link></div>
          {eventsResult.error ? <p role="alert" className="py-6 text-sm text-error">Unable to load events.</p> : upcoming.length ? <ul className="divide-y divide-border">{upcoming.map((event) => <li key={event.id}><Link href={`/admin/events/${event.id}`} className="flex items-center justify-between gap-4 py-4 hover:text-chitkaar-magenta"><div className="min-w-0"><p className="font-semibold">{event.title}</p><p className="mt-1 text-sm text-foreground-muted">{formatEventSchedule(event.start_at, null, event.time_known).date}{event.time_known ? ` · ${formatEventSchedule(event.start_at, null, true).time}` : ""}</p></div><span className="shrink-0 rounded-md bg-surface-muted px-2 py-1 text-xs capitalize text-foreground-muted">{event.publication_status}</span></Link></li>)}</ul> : <p className="py-6 text-sm text-foreground-muted">No upcoming events.</p>}
        </section>
        <section aria-labelledby="programs-heading">
          <div className="flex items-center justify-between border-b border-border pb-4"><h2 id="programs-heading" className="text-lg font-semibold">Recent programs</h2><Link href="/admin/programs" className="inline-flex items-center gap-1 text-sm font-semibold text-chitkaar-magenta">View all <ArrowRight className="h-4 w-4" /></Link></div>
          {programsResult.error ? <p role="alert" className="py-6 text-sm text-error">Unable to load programs.</p> : programs.length ? <ul className="divide-y divide-border">{programs.slice(0, 5).map((program) => <li key={program.id}><Link href={`/admin/programs/${program.id}`} className="flex items-center justify-between gap-4 py-4 hover:text-chitkaar-magenta"><span className="font-semibold">{program.title}</span><span className="shrink-0 rounded-md bg-surface-muted px-2 py-1 text-xs capitalize text-foreground-muted">{program.status}</span></Link></li>)}</ul> : <div className="py-6"><p className="text-sm text-foreground-muted">No programs yet.</p><Link href="/admin/programs/new" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-chitkaar-magenta"><Plus className="h-4 w-4" /> Create a program</Link></div>}
        </section>
      </div>
    </div>
  );
}

function Metric({ label, value, icon: Icon }: { label: string; value: number | null; icon: typeof CalendarDays }) {
  return <div className="rounded-lg border border-border bg-surface p-5"><div className="flex items-center justify-between gap-3"><p className="text-sm text-foreground-muted">{label}</p><Icon className="h-5 w-5 text-chitkaar-teal-dark dark:text-chitkaar-teal" aria-hidden="true" /></div><p className="mt-4 text-3xl font-semibold">{value ?? "Unavailable"}</p></div>;
}
