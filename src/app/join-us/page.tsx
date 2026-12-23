import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ContactForm } from "@/components/sections/contact-form";

export const metadata = {
  title: "Join Us | Chitkaar",
  description: "Connect with Chitkaar and find ways to get involved in our community.",
};

export default function JoinUsPage() {
  return <>
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a>
    <SiteHeader />
    <main id="main-content">
      <section className="border-b border-border bg-background py-14 sm:py-24">
        <div className="chitkaar-container grid gap-6 lg:grid-cols-2 lg:gap-20">
          <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-teal-dark dark:text-chitkaar-teal">Get involved</p><h1 className="mt-4 max-w-xl text-4xl font-bold tracking-tight sm:text-5xl">There is a place for you in the work.</h1></div>
          <div className="max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg sm:leading-8"><p>Bring your time, skills, or ideas to a community working towards meaningful change.</p><p className="mt-4">Tell us how you would like to get involved and the team can connect with you.</p><a href="#enquiry" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-chitkaar-magenta px-6 py-3 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark">Get in touch <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></div>
        </div>
      </section>
      <section aria-labelledby="ways-heading" className="border-b border-border bg-surface py-14 sm:py-20">
        <div className="chitkaar-container"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-magenta">Take part</p><h2 id="ways-heading" className="mt-4 text-3xl font-bold sm:text-4xl">Ways to get involved</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-2xl border border-border bg-background p-6"><h3 className="text-xl font-semibold">Join or volunteer</h3><p className="mt-3 leading-7 text-foreground-muted">Share your interests and skills with the team.</p><a href="#enquiry" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Send an enquiry <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></article>
            <article className="rounded-2xl border border-border bg-background p-6"><h3 className="text-xl font-semibold">Attend an event</h3><p className="mt-3 leading-7 text-foreground-muted">Discover events and opportunities to participate.</p><Link href="/events" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Explore events <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></article>
            <article className="rounded-2xl border border-border bg-background p-6"><h3 className="text-xl font-semibold">Explore our work</h3><p className="mt-3 leading-7 text-foreground-muted">Learn about Chitkaar&apos;s projects and initiatives.</p><Link href="/projects" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">View projects <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></article>
          </div>
        </div>
      </section>
      <section id="enquiry" aria-labelledby="enquiry-heading" className="bg-background py-14 sm:py-20"><div className="chitkaar-container grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-teal-dark dark:text-chitkaar-teal">Connect with us</p><h2 id="enquiry-heading" className="mt-4 text-3xl font-bold sm:text-4xl">Let&apos;s start a conversation.</h2><p className="mt-5 max-w-xl leading-7 text-foreground-muted">Tell us a little about yourself and how you would like to participate. This message is an enquiry, not a membership application.</p></div><ContactForm initialSubject="Joining or volunteering" /></div></section>
    </main>
    <SiteFooter />
  </>;
}
