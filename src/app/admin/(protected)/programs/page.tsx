import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export default async function ProgramsPage() {
  const supabase = await createClient();

  const { data: programs, error } = await supabase
    .from("programs")
    .select(
      `
        id,
        title,
        slug,
        description,
        status,
        published_at,
        updated_at
      `,
    )
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-chitkaar-teal">
            Content
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Programs
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-muted">
            Create and manage the programs published by Chitkaar.
          </p>
        </div>

        <Link
          href="/admin/programs/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Program
        </Link>
      </section>

      <section className="overflow-hidden rounded-3xl border border-border bg-surface shadow-soft">
        {error ? (
          <div className="p-8">
            <p className="font-semibold text-foreground">
              Unable to load programs.
            </p>
            <p className="mt-2 text-sm text-foreground-muted">
              {error.message}
            </p>
          </div>
        ) : programs?.length ? (
          <div className="divide-y divide-border">
            {programs.map((program) => (
              <Link
                key={program.id}
                href={`/admin/programs/${program.id}`}
                className="group block p-5 transition-colors hover:bg-surface-muted sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="truncate text-base font-semibold text-foreground">
                        {program.title}
                      </h2>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          program.status === "published"
                            ? "bg-chitkaar-teal-soft text-chitkaar-teal"
                            : "bg-surface-muted text-foreground-muted"
                        }`}
                      >
                        {program.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-foreground-muted">
                      /{program.slug}
                    </p>

                    {program.description ? (
                      <p className="mt-3 line-clamp-2 max-w-3xl text-sm leading-6 text-foreground-muted">
                        {program.description}
                      </p>
                    ) : null}
                  </div>

                  <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-foreground-muted transition-transform group-hover:translate-x-1" />
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-foreground-muted">
                  <span>
                    Updated{" "}
                    {new Date(program.updated_at).toLocaleDateString()}
                  </span>

                  {program.published_at ? (
                    <span>
                      Published{" "}
                      {new Date(program.published_at).toLocaleDateString()}
                    </span>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center">
            <h2 className="text-lg font-semibold text-foreground">
              No programs yet
            </h2>
            <p className="mt-2 text-sm text-foreground-muted">
              Create your first Chitkaar program to get started.
            </p>
            <Link
              href="/admin/programs/new"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-chitkaar-teal hover:underline"
            >
              Create a program
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
