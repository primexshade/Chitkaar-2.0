import { ArrowUpRight, CalendarDays, HeartHandshake, Users } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: adminUser } = user
    ? await supabase
        .from("admin_users")
        .select(
          `
            name,
            email,
            roles (
              code,
              name
            )
          `,
        )
        .eq("id", user.id)
        .single()
    : { data: null };

  const firstName = adminUser?.name?.split(" ")[0] ?? "Admin";

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface shadow-soft">
        {/* Decorative brand shapes */}
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-chitkaar-yellow-soft blur-3xl"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-chitkaar-teal-soft blur-3xl"
        />

        <div
          aria-hidden="true"
          className="absolute right-1/3 top-1/2 h-32 w-32 rounded-full bg-chitkaar-magenta-soft blur-3xl"
        />

        <div className="relative px-6 py-8 sm:px-8 sm:py-10">
          <div className="max-w-3xl chitkaar-dashboard-enter">
            <div className="mb-4 inline-flex items-center rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-chitkaar-teal">
              Chitkaar Administration
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Hi, {firstName} 👋
            </h1>

            <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg">
              Welcome back to the Chitkaar administration dashboard. Here&apos;s
              an overview of what&apos;s happening across the organization.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section
        aria-label="Dashboard overview"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardCard
          title="Programs"
          value="—"
          description="Manage Chitkaar programs"
          icon={HeartHandshake}
          accent="teal"
          delay="delay-100"
        />

        <DashboardCard
          title="Events"
          value="—"
          description="Upcoming and past events"
          icon={CalendarDays}
          accent="yellow"
          delay="delay-200"
        />

        <DashboardCard
          title="People"
          value="—"
          description="Members and volunteers"
          icon={Users}
          accent="magenta"
          delay="delay-300"
        />

        <DashboardCard
          title="Impact"
          value="—"
          description="Track organizational impact"
          icon={ArrowUpRight}
          accent="teal"
          delay="delay-[400ms]"
        />
      </section>

      {/* Main dashboard grid */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="chitkaar-dashboard-card rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-chitkaar-teal">
                Overview
              </p>

              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                Chitkaar at a glance
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-foreground-muted">
                Your dashboard will surface live information from the Chitkaar
                platform as each administration module is connected.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-chitkaar-teal-soft text-chitkaar-teal sm:flex"
            >
              <ArrowUpRight className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <MiniMetric label="Content" value="Ready" />
            <MiniMetric label="Community" value="Growing" />
            <MiniMetric label="Impact" value="Building" />
          </div>
        </div>

        <div className="chitkaar-dashboard-card rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-chitkaar-magenta">
            Quick access
          </p>

          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            Keep building.
          </h2>

          <p className="mt-3 text-sm leading-6 text-foreground-muted">
            Use the administration sidebar to manage Chitkaar&apos;s content,
            people, events, finances, and settings.
          </p>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-chitkaar-yellow via-chitkaar-teal to-chitkaar-magenta" />
          </div>

          <p className="mt-3 text-xs text-foreground-muted">
            Administration workspace
          </p>
        </div>
      </section>
    </div>
  );
}

type DashboardCardProps = {
  title: string;
  value: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: "yellow" | "teal" | "magenta";
  delay: string;
};

function DashboardCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
  delay,
}: DashboardCardProps) {
  const accentClasses = {
    yellow: "bg-chitkaar-yellow-soft text-chitkaar-yellow",
    teal: "bg-chitkaar-teal-soft text-chitkaar-teal",
    magenta: "bg-chitkaar-magenta-soft text-chitkaar-magenta",
  };

  return (
    <article
      className={`chitkaar-dashboard-card chitkaar-dashboard-enter ${delay} rounded-3xl border border-border bg-surface p-5 shadow-soft`}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${accentClasses[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <span className="text-xs font-medium text-foreground-muted">
          Dashboard
        </span>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-foreground-muted">{title}</p>

        <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
          {value}
        </p>

        <p className="mt-2 text-xs leading-5 text-foreground-muted">
          {description}
        </p>
      </div>
    </article>
  );
}

function MiniMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface-muted p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-foreground-muted">
        {label}
      </p>

      <p className="mt-2 text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}