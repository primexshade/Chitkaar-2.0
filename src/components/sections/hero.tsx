import { Reveal } from "@/components/ui/reveal";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden"
    >
      <div className="chitkaar-container grid items-center gap-8 py-12 sm:gap-12 sm:py-20 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
        {/* Hero Content */}
        <div className="max-w-3xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-teal">
            Chitkaar 2.0
          </p>
        <Reveal>
          <h1
            id="hero-heading"
            className="max-w-4xl text-4xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            Creating a more fearless, self-reliant future.
          </h1>
        </Reveal>

          <p className="mt-5 max-w-2xl text-base leading-7 text-foreground-muted sm:mt-7 sm:text-xl sm:leading-8">
            We work with communities to uplift women, build confidence, and
            create meaningful change through action.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
            <a
              href="#get-involved"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-chitkaar-magenta px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-chitkaar-magenta-dark"
            >
              Get Involved
            </a>

            <a
              href="/about"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-surface-muted"
            >
              Learn About Chitkaar
            </a>
          </div>
        </div>

        {/* Replaceable Hero Media */}
        <div
          aria-label="Featured Chitkaar content"
          className="relative flex items-center justify-center lg:min-h-[480px]"
        >
          {/* Decorative background accents */}
          <div
            aria-hidden="true"
            className="absolute right-4 top-8 h-40 w-40 rounded-full bg-chitkaar-yellow-soft blur-3xl"
          />

          <div
            aria-hidden="true"
            className="absolute bottom-6 left-4 h-36 w-36 rounded-full bg-chitkaar-teal-soft blur-3xl"
          />

          <div
            aria-hidden="true"
            className="absolute right-0 top-1/2 h-28 w-28 -translate-y-1/2 rounded-full bg-chitkaar-magenta-soft blur-3xl"
          />

          {/* Featured Content Card */}
          <div className="relative w-full max-w-lg">
            <div className="relative min-h-52 overflow-hidden rounded-[1.5rem] border border-border bg-surface/70 shadow-soft backdrop-blur-sm sm:aspect-[4/3] sm:rounded-[2.5rem]">
              {/* Brand accents */}
              <div
                aria-hidden="true"
                className="absolute left-0 top-12 h-20 w-1 rounded-r-full bg-chitkaar-yellow"
              />

              <div
                aria-hidden="true"
                className="absolute bottom-12 right-0 h-20 w-1 rounded-l-full bg-chitkaar-magenta"
              />

              {/* Placeholder Content */}
              <div className="flex min-h-52 flex-col items-center justify-center px-6 py-8 text-center sm:h-full sm:px-12">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-chitkaar-teal">
                  Our community
                </p>

                <p className="mt-3 max-w-sm text-xl font-semibold tracking-tight text-foreground sm:mt-4 sm:text-3xl">
                  Stories, people, and moments that create change.
                </p>

                <p className="mt-4 max-w-sm text-sm leading-6 text-foreground-muted">
                  Together, we can make room for confidence, opportunity,
                  and meaningful action.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
