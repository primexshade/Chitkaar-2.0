import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = {
  title: "About | Chitkaar",
  description: "Meet Chitkaar Welfare Society and learn about its origins and work.",
};

const areas = ["Education", "Healthcare", "Livelihood", "Women empowerment", "Child welfare", "Community development"];
const sections = [
  { href: "#what-is-chitkaar", label: "What is Chitkaar?" },
  { href: "#history", label: "Our history" },
  { href: "#team", label: "The team" },
  { href: "#impact", label: "Impact" },
];

export default function AboutPage() {
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a>
      <SiteHeader />
      <main id="main-content">
        <section id="what-is-chitkaar" aria-labelledby="about-title" className="border-b border-border bg-background py-14 sm:py-24">
          <div className="chitkaar-container">
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-20">
              <div><p className="text-sm font-semibold uppercase text-chitkaar-magenta">About us</p><h1 id="about-title" className="mt-4 text-4xl font-bold text-foreground sm:text-5xl">What is Chitkaar?</h1></div>
              <div className="max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg sm:leading-8"><p>Chitkaar Welfare Society is a youth-led organization working to uplift women, children, rural communities, and underserved communities.</p><p className="mt-4 sm:mt-5">We believe in community-led action that helps people build confidence, opportunity, and self-reliance.</p></div>
            </div>
            <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-2 sm:mt-12">
              {sections.map((section) => <a key={section.href} href={section.href} className="inline-flex min-h-11 items-center rounded-full border border-border-strong px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted">{section.label}</a>)}
            </nav>
          </div>
        </section>
        <section id="history" aria-labelledby="history-title" className="border-b border-border bg-surface py-16 sm:py-24">
          <div className="chitkaar-container grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div><p className="text-sm font-semibold uppercase text-chitkaar-teal-dark dark:text-chitkaar-teal">Our beginnings</p><h2 id="history-title" className="mt-4 text-3xl font-bold sm:text-4xl">History &amp; background</h2></div>
            <div className="max-w-2xl text-base leading-7 text-foreground-muted sm:leading-8"><p>Chitkaar began when Ishita Jaiswal was still in school. Together with friends, she started with a focus on women&apos;s upliftment.</p><p className="mt-4 sm:mt-5">That youth-led spirit continues to shape a broader commitment to women, children, and communities.</p></div>
          </div>
        </section>
        <section id="team" aria-labelledby="team-title" className="border-b border-border bg-background py-16 sm:py-24">
          <div className="chitkaar-container grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div><p className="text-sm font-semibold uppercase text-chitkaar-magenta">Our people</p><h2 id="team-title" className="mt-4 text-3xl font-bold sm:text-4xl">The team</h2></div>
            <div className="max-w-2xl text-base leading-7 text-foreground-muted sm:leading-8"><p>Chitkaar brings together a youth-led team committed to working alongside communities and turning care into action.</p><div className="mt-6 border-l-4 border-chitkaar-yellow pl-4"><p className="font-semibold text-foreground">Ishita Jaiswal</p><p className="text-sm">Founder</p></div><Link href="/join-us" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Join the community <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
          </div>
        </section>
        <section id="impact" aria-labelledby="impact-title" className="bg-surface py-16 sm:py-24">
          <div className="chitkaar-container"><p className="text-sm font-semibold uppercase text-chitkaar-teal-dark dark:text-chitkaar-teal">Our work</p><h2 id="impact-title" className="mt-4 text-3xl font-bold sm:text-4xl">Impact</h2><p className="mt-5 max-w-2xl text-base leading-7 text-foreground-muted">Our work spans areas that support people and communities in building a more self-reliant future.</p><ul className="mt-8 grid gap-x-10 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">{areas.map((area) => <li key={area} className="border-t border-border py-4 text-base font-semibold sm:py-5 sm:text-lg">{area}</li>)}</ul><Link href="/projects" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Explore our projects <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
