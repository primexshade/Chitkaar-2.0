"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function EventError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <><SiteHeader /><main className="chitkaar-container py-16"><h1 className="text-3xl font-bold">Event temporarily unavailable</h1><p className="mt-4 text-foreground-muted">Please try again or return to the events list.</p><div className="mt-6 flex flex-wrap gap-4"><button type="button" onClick={reset} className="min-h-11 rounded-md bg-chitkaar-magenta px-5 text-sm font-semibold text-white">Try again</button><Link href="/events" className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-5 text-sm font-semibold">All events</Link></div></main><SiteFooter /></>;
}
