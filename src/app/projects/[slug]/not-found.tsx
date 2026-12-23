import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function ProjectNotFound() {
  return <><SiteHeader /><main className="chitkaar-container py-16 sm:py-20"><h1 className="text-3xl font-bold">Project not found</h1><p className="mt-4 max-w-lg leading-7 text-foreground-muted">This project may no longer be available.</p><Link href="/projects" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-chitkaar-magenta px-5 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark"><ArrowLeft className="h-4 w-4" aria-hidden="true" />All projects</Link></main><SiteFooter /></>;
}
