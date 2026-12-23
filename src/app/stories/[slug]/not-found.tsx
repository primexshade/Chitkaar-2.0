import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function StoryNotFound() {
  return <><SiteHeader /><main className="chitkaar-container py-16"><h1 className="text-3xl font-bold">Story not found</h1><p className="mt-4 text-foreground-muted">This story may no longer be available.</p><Link href="/blogs" className="mt-6 inline-flex min-h-11 items-center rounded-md bg-chitkaar-magenta px-5 text-sm font-semibold text-white">All blogs</Link></main><SiteFooter /></>;
}
