import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { About } from "@/components/sections/about";
import { Hero } from "@/components/sections/hero";
import { Programs } from "@/components/sections/programs";
import { Team } from "@/components/sections/team";
import { Impact } from "@/components/sections/impact";
import { GetInvolved } from "@/components/sections/get-involved";
import { Events } from "@/components/sections/events";
import { Stories } from "@/components/sections/stories";
import { Contact } from "@/components/sections/contact";
import { createClient } from "@/lib/supabase/server";

export default async function Home({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  const { subject } = await searchParams;
  const contactSubject = typeof subject === "string" ? subject.slice(0, 160) : "";
  const supabase = await createClient();

  const { data: programs, error: programsError } = await supabase
    .from("programs")
    .select("id, title, slug, description")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground">Skip to content</a>
      <SiteHeader />

      <main id="main-content">
        <Hero />
        <About />
        <Programs programs={programs ?? []} hasError={Boolean(programsError)} />
        <Impact />
        <GetInvolved />
        <Events />
        <Stories />
        <Team />
        <Contact key={contactSubject} initialSubject={contactSubject} />
      </main>
      <SiteFooter />
    </>
  );
}
