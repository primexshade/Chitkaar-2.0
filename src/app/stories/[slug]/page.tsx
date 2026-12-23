import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { createClient } from "@/lib/supabase/server";

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: story, error } = await supabase.from("stories").select("title,summary,content").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw new Error("Unable to load story.");
  if (!story) notFound();
  return <><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a><SiteHeader /><main id="main-content" className="bg-background py-12 sm:py-20"><div className="chitkaar-container"><Link href="/blogs" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-chitkaar-magenta"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All blogs</Link><article className="mt-8 max-w-3xl sm:mt-10"><h1 className="break-words text-4xl font-bold sm:text-5xl">{story.title}</h1>{story.summary && <p className="mt-6 break-words text-lg leading-8 text-foreground-muted">{story.summary}</p>}<div className="mt-8 whitespace-pre-wrap break-words text-base leading-8 text-foreground-muted">{story.content}</div></article></div></main><SiteFooter /></>;
}
