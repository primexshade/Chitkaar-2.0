import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ContactForm } from "@/components/sections/contact-form";

export const metadata = { title: "Contact | Chitkaar", description: "Get in touch with the Chitkaar team." };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  const { subject } = await searchParams;
  const initialSubject = typeof subject === "string" ? subject.slice(0, 160) : "";
  return <><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a><SiteHeader /><main id="main-content">
    <section className="border-b border-border bg-background py-14 sm:py-24"><div className="chitkaar-container grid gap-6 lg:grid-cols-2 lg:gap-20"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-teal-dark dark:text-chitkaar-teal">Contact</p><h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Let&apos;s start a conversation.</h1></div><div className="max-w-xl text-base leading-7 text-foreground-muted sm:text-lg sm:leading-8"><p>Whether you want to collaborate, learn more about our work, or share an idea, we&apos;d love to hear from you.</p><a href="#contact-form" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-chitkaar-magenta px-6 py-3 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark">Send a message <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></div></div></section>
    <section id="contact-form" aria-labelledby="contact-heading" className="bg-surface py-14 sm:py-20"><div className="chitkaar-container grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-chitkaar-magenta">Get in touch</p><h2 id="contact-heading" className="mt-4 text-3xl font-bold sm:text-4xl">Tell us what&apos;s on your mind.</h2><p className="mt-5 max-w-xl leading-7 text-foreground-muted">Complete the form and your message will be shared with the Chitkaar team.</p><div className="mt-6 flex flex-wrap gap-x-6"><Link href="/join-us" className="inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Join us <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link><Link href="/projects" className="inline-flex min-h-11 items-center gap-2 font-semibold text-chitkaar-magenta">Explore projects <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div></div><ContactForm key={initialSubject} initialSubject={initialSubject} /></div></section>
  </main><SiteFooter /></>;
}
