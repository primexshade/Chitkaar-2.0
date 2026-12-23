import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Team() {
  return (
    <section
      id="team"
      aria-labelledby="team-heading"
      className="border-t border-border bg-surface py-16 sm:py-28 lg:py-32"
    >
      <div className="chitkaar-container">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-magenta">
            The People
          </p>

          <h2
            id="team-heading"
            className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
          >
            Meet the people behind Chitkaar.
          </h2>

          <p className="mt-5 text-lg leading-8 text-foreground-muted">
            A passionate team working together to create meaningful,
            community-led change.
          </p>
        </div>

        <div className="mt-8 grid gap-6 border-t border-border pt-6 sm:mt-12 sm:grid-cols-[1fr_1.4fr] sm:pt-8">
          <div><p className="text-sm font-semibold text-chitkaar-magenta">Our beginnings</p><h3 className="mt-2 text-2xl font-semibold">Ishita Jaiswal</h3><p className="mt-1 text-sm text-foreground-muted">Founder</p></div>
          <div><p className="max-w-xl text-base leading-7 text-foreground-muted">Chitkaar began with Ishita and her friends, and continues as a youth-led community working together for change.</p><Link href="/about#team" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-chitkaar-magenta">About our team <ArrowRight className="h-4 w-4" /></Link></div>
        </div>
      </div>
    </section>
  );
}
