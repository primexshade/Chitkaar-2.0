"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

export function ContactForm({ initialSubject = "" }: { initialSubject?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setState("sending");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(data)) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send your message.");
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send your message.");
      setState("error");
    }
  }

  return <form onSubmit={submit} className="space-y-5 rounded-lg border border-border bg-background p-6 sm:p-8">
    <h3 className="text-2xl font-semibold">Send us a message</h3>
    {state === "sent" && <p role="status" className="rounded-md bg-chitkaar-teal-soft p-4 text-sm text-foreground">Thank you. Your message has been received.</p>}
    {state === "error" && <p role="alert" className="rounded-md bg-chitkaar-magenta-soft p-4 text-sm text-foreground">{error}</p>}
    <div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-semibold">Name<input name="name" autoComplete="name" required minLength={2} maxLength={120} className="admin-input mt-2" /></label><label className="block text-sm font-semibold">Email<input name="email" type="email" autoComplete="email" required maxLength={254} className="admin-input mt-2" /></label></div>
    <label className="block text-sm font-semibold">Subject <span className="font-normal text-foreground-muted">(optional)</span><input name="subject" defaultValue={initialSubject} maxLength={160} className="admin-input mt-2" /></label>
    <label className="block text-sm font-semibold">Message<textarea name="message" required minLength={10} maxLength={5000} rows={5} aria-describedby="contact-message-help" className="admin-input mt-2 resize-y" /><span id="contact-message-help" className="mt-2 block font-normal text-foreground-muted">Please write at least 10 characters.</span></label>
    <button type="submit" disabled={state === "sending"} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-chitkaar-magenta px-5 py-3 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark disabled:opacity-60">{state === "sending" ? <>Sending <Loader2 className="h-4 w-4 animate-spin" /></> : <>Send message <ArrowRight className="h-4 w-4" /></>}</button>
  </form>;
}
