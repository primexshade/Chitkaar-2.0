import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/ui/container";
import { ThemeToggle } from "@/components/ui/theme-toggle";

import { MobileNav } from "./mobile-nav";

const navigation = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Events", href: "/events" },
  { label: "Blogs", href: "/blogs" },
  { label: "Join Us", href: "/join-us" },
  { label: "Donate", href: "/donate" },
  { label: "Features/Media", href: "/media" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
      <Container className="flex min-h-20 items-center justify-between gap-6">
        <Link
          href="/"
          className="shrink-0 rounded-md"
          aria-label="Chitkaar home"
        >
          <Image
            src="/brand/logo.png"
            alt="Chitkaar"
            width={2172}
            height={724}
            className="h-auto w-40 object-contain sm:w-48"
            priority
          />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-4 xl:flex"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium text-foreground transition-colors duration-200 hover:text-chitkaar-magenta"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <ThemeToggle />
        </div>

        <MobileNav navigation={navigation} />
      </Container>
    </header>
  );
}
