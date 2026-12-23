import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Blogs | Chitkaar", description: "Stories from the Chitkaar community." };

export default async function BlogsPage() {
  const supabase = await createClient();
  const { data: stories, error } = await supabase.from("stories").select("id,title,slug,summary,published_at").eq("status", "published").order("published_at", { ascending: false });
  return <><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a><SiteHeader /><main id="main-content"><section className="border-b border-border bg-background py-14 sm:py-20"><div className="chitkaar-container"><p className="text-sm font-semibold uppercase text-chitkaar-magenta">Stories from Chitkaar</p><h1 className="mt-4 text-4xl font-bold sm:text-5xl">Blogs</h1><p className="mt-5 max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg">Ideas, experiences, and stories from our community.</p></div></section><section aria-labelledby="blogs-heading" className="bg-surface py-16 sm:py-20"><div className="chitkaar-container"><h2 id="blogs-heading" className="text-2xl font-semibold">Latest stories</h2>{error ? <p role="status" className="mt-8 text-foreground-muted">Stories are temporarily unavailable. Please try again later.</p> : stories?.length ? <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{stories.map((story) => <article key={story.id} className="flex min-w-0 flex-col rounded-lg border border-border bg-background p-6"><h3 className="break-words text-xl font-semibold">{story.title}</h3>{story.summary && <p className="mt-3 break-words text-sm leading-6 text-foreground-muted">{story.summary}</p>}<Link href={`/stories/${encodeURIComponent(story.slug)}`} className="mt-5 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-chitkaar-magenta">Read story <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></article>)}</div> : <p className="mt-8 text-foreground-muted">There are no published stories yet.</p>}</div></section></main><SiteFooter /></>;
}
