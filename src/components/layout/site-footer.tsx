import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-chitkaar-black text-white">
      <div className="chitkaar-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:py-16">
        <div><p className="text-2xl font-bold">Chitkaar</p><p className="mt-3 max-w-sm text-sm leading-6 text-white/70">A youth-led community working towards a more fearless, self-reliant future.</p></div>
        <div><p className="text-xs font-semibold uppercase text-white/60">Explore</p><nav aria-label="Footer navigation" className="mt-4 grid gap-3 text-sm font-medium"><Link href="/about" className="hover:text-chitkaar-yellow">About</Link><Link href="/projects" className="hover:text-chitkaar-yellow">Projects</Link><Link href="/events" className="hover:text-chitkaar-yellow">Events</Link><Link href="/blogs" className="hover:text-chitkaar-yellow">Blogs</Link><Link href="/media" className="hover:text-chitkaar-yellow">Features/Media</Link></nav></div>
        <div><p className="text-xs font-semibold uppercase text-white/60">Get involved</p><p className="mt-4 max-w-xs text-sm leading-6 text-white/70">Be part of community-led change.</p><Link href="/join-us" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-chitkaar-yellow">Join us <ArrowUpRight className="h-4 w-4" /></Link><Link href="/donate" className="block py-2 text-sm font-medium hover:text-chitkaar-yellow">Donate</Link><Link href="/contact" className="block py-2 text-sm font-medium hover:text-chitkaar-yellow">Contact</Link></div>
      </div>
      <div className="border-t border-white/15"><div className="chitkaar-container py-5 text-xs text-white/60">Chitkaar Welfare Society</div></div>
    </footer>
  );
}
