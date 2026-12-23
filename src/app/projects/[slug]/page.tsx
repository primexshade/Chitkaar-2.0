import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: project, error } = await supabase.from("programs").select("id,title,description,content").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw new Error("Unable to load project.");
  if (!project) notFound();
  const { data: photos } = await supabase.from("project_photos").select("id,alt_text").eq("program_id", project.id).order("created_at", { ascending: true }).order("id", { ascending: true });
  const { data: events } = await supabase.from("events").select("id,title,slug").eq("program_id", project.id).eq("publication_status", "published").order("start_at", { ascending: false, nullsFirst: false });

  const subject = `Interest in ${project.title}`.slice(0, 160);
  return <><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a><SiteHeader /><main id="main-content" className="bg-background py-12 sm:py-20"><div className="chitkaar-container"><Link href="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-chitkaar-magenta"><ArrowLeft className="h-4 w-4" aria-hidden="true" />All projects</Link><article className="mt-8 max-w-3xl sm:mt-10"><h1 className="break-words text-4xl font-bold sm:text-5xl">{project.title}</h1>{project.description && <p className="mt-6 break-words text-lg leading-8 text-foreground-muted">{project.description}</p>}{project.content && <div className="mt-8 whitespace-pre-wrap break-words text-base leading-8 text-foreground-muted">{project.content}</div>}{photos?.length ? <section aria-labelledby="project-gallery-title" className="mt-10"><h2 id="project-gallery-title" className="text-2xl font-semibold">Project photos</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{photos.map((photo) => <Image key={photo.id} src={`/api/project-photos/${photo.id}`} alt={photo.alt_text} width={800} height={600} unoptimized className="aspect-[4/3] w-full rounded-xl object-cover" />)}</div></section> : null}{events?.length ? <section aria-labelledby="project-events-title" className="mt-10"><h2 id="project-events-title" className="text-2xl font-semibold">Related events</h2><ul className="mt-4 divide-y divide-border border-y border-border">{events.map((event) => <li key={event.id}><Link href={`/events/${encodeURIComponent(event.slug)}`} className="inline-flex min-h-11 items-center py-3 font-semibold text-chitkaar-magenta">{event.title} →</Link></li>)}</ul></section> : null}<Link href={`/contact?subject=${encodeURIComponent(subject)}#contact-form`} className="mt-10 inline-flex min-h-11 items-center rounded-md bg-chitkaar-magenta px-5 py-3 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark">Ask about this project</Link></article></div></main><SiteFooter /></>;
}
