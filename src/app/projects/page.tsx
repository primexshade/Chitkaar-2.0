import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FolderHeart } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Projects | Chitkaar",
  description: "Explore Chitkaar's community projects and programs.",
};

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data: projects, error } = await supabase
    .from("programs")
    .select("id,title,slug,description")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  const ids = projects?.map((project) => project.id) ?? [];
  const { data: photos } = ids.length ? await supabase.from("project_photos").select("id,program_id,alt_text").in("program_id", ids).order("created_at", { ascending: true }).order("id", { ascending: true }) : { data: [] };
  const covers = new Map<string, { id: string; alt_text: string }>();
  for (const photo of photos ?? []) if (!covers.has(photo.program_id)) covers.set(photo.program_id, photo);

  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a>
      <SiteHeader />
      <main id="main-content">
        <section className="border-b border-border bg-background py-16 sm:py-20">
          <div className="chitkaar-container">
            <p className="text-sm font-semibold uppercase text-chitkaar-magenta">Our work</p>
            <h1 className="mt-4 text-4xl font-bold text-foreground sm:text-5xl">Projects</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg">Explore the work bringing Chitkaar and communities together.</p>
          </div>
        </section>
        <section aria-labelledby="projects-heading" className="bg-surface py-16 sm:py-20">
          <div className="chitkaar-container">
            <h2 id="projects-heading" className="text-2xl font-bold text-foreground">Our projects</h2>
            {error ? (
              <p role="alert" className="mt-8 text-foreground-muted">Projects could not be loaded. Please try again later.</p>
            ) : projects?.length ? (
              <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {projects.map((project) => (
                  <article key={project.id} className="flex min-w-0 gap-3 rounded-lg border border-border bg-background p-4 sm:gap-4 sm:p-5">
                    {covers.has(project.id) ? <Image src={`/api/project-photos/${covers.get(project.id)!.id}`} alt={covers.get(project.id)!.alt_text} width={112} height={150} unoptimized className="aspect-[3/4] w-20 shrink-0 rounded-md object-cover sm:w-28" /> : <div aria-hidden="true" className="flex aspect-[3/4] w-20 shrink-0 items-center justify-center rounded-md bg-chitkaar-teal-soft text-chitkaar-teal-dark dark:text-chitkaar-teal sm:w-28"><FolderHeart className="h-8 w-8" /></div>}
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-lg font-semibold text-foreground">{project.title}</h3>
                      {project.description && <p className="mt-3 line-clamp-4 break-words text-sm leading-6 text-foreground-muted">{project.description}</p>}
                      <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md bg-chitkaar-magenta px-3 py-2 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark">View project <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="mt-8 text-foreground-muted">There are no published projects right now.</p>}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
