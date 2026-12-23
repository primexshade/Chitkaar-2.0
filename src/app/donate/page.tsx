import Link from "next/link";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ContactForm } from "@/components/sections/contact-form";

export const metadata = {
  title: "Donate | Chitkaar",
  description: "Learn how to support Chitkaar and contact the team about donations.",
};

export default function DonatePage() {
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a>
      <SiteHeader />
      <main id="main-content">
        <section className="border-b border-border bg-background py-14 sm:py-24">
          <div className="chitkaar-container grid gap-7 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-magenta">Support our work</p>
              <h1 className="mt-4 max-w-xl text-4xl font-bold tracking-tight sm:text-5xl">Help make meaningful change possible.</h1>
            </div>
            <div className="max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg sm:leading-8">
              <p>Your interest in supporting Chitkaar helps us continue working alongside communities.</p>
              <p className="mt-4">Get in touch with our team to ask about supporting our work.</p>
              <a href="#donation-enquiry" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-chitkaar-magenta px-6 py-3 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark">Ask about donating <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section aria-labelledby="payment-heading" className="border-b border-border bg-surface py-14 sm:py-20">
          <div className="chitkaar-container grid gap-7 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-teal-dark dark:text-chitkaar-teal">Donations</p><h2 id="payment-heading" className="mt-4 text-3xl font-bold sm:text-4xl">Donation information</h2><p className="mt-5 max-w-xl leading-7 text-foreground-muted">Thank you for considering a contribution. You can contact us with any questions about how to support Chitkaar.</p></div>
            <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">
              <HeartHandshake className="h-8 w-8 text-chitkaar-magenta" aria-hidden="true" />
              <h3 className="mt-5 text-xl font-semibold">Payment details coming soon</h3>
              <p className="mt-3 leading-7 text-foreground-muted">Online donation details are not available yet. Please contact the team for more information.</p>
              <a href="#donation-enquiry" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Contact the team <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section id="donation-enquiry" aria-labelledby="enquiry-heading" className="bg-background py-14 sm:py-20">
          <div className="chitkaar-container grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-magenta">Get in touch</p><h2 id="enquiry-heading" className="mt-4 text-3xl font-bold sm:text-4xl">Ask about supporting Chitkaar.</h2><p className="mt-5 max-w-xl leading-7 text-foreground-muted">Send your question to the team using the form. Please do not include payment or banking details in your message.</p><div className="mt-6 flex flex-wrap gap-x-6"><Link href="/projects" className="inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Explore projects <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link><Link href="/join-us" className="inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Other ways to help <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div></div>
            <ContactForm initialSubject="Donation enquiry" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
