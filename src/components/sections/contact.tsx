import { ContactForm } from "./contact-form";

export function Contact({ initialSubject = "" }: { initialSubject?: string }) {
  return <section id="contact" aria-labelledby="contact-heading" className="border-t border-border bg-surface py-16 sm:py-24"><div className="chitkaar-container grid gap-8 sm:gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20"><div className="max-w-xl"><p className="text-sm font-semibold uppercase text-chitkaar-teal-dark dark:text-chitkaar-teal">Contact</p><h2 id="contact-heading" className="mt-4 text-4xl font-bold sm:text-5xl">Let&apos;s start a conversation.</h2><p className="mt-5 text-lg leading-8 text-foreground-muted">Whether you want to join, volunteer, collaborate, or learn more about Chitkaar, we&apos;d love to hear from you.</p></div><ContactForm initialSubject={initialSubject} /></div></section>;
}
