"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileText,
  FolderKanban,
  GalleryHorizontal,
  HeartHandshake,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  UserRoundCog,
  UserRoundPlus,
  Wallet,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    accent: "teal",
  },
  {
    label: "Content",
    items: [
      { label: "Pages", href: "/admin/pages", icon: FileText },
      { label: "Programs", href: "/admin/programs", icon: FolderKanban },
      { label: "Stories", href: "/admin/stories", icon: HeartHandshake },
      { label: "Announcements", href: "/admin/announcements", icon: Bell },
      { label: "Gallery", href: "/admin/gallery", icon: GalleryHorizontal },
    ],
  },
  {
    label: "Events",
    items: [
      { label: "Events", href: "/admin/events", icon: CalendarDays },
      {
        label: "Registrations",
        href: "/admin/registrations",
        icon: ClipboardList,
      },
    ],
  },
  {
    label: "People",
    items: [
      { label: "Team", href: "/admin/team", icon: Users },
      {
        label: "Memberships",
        href: "/admin/memberships",
        icon: UserRoundPlus,
      },
      {
        label: "Volunteers",
        href: "/admin/volunteers",
        icon: Users,
      },
    ],
  },
  {
    label: "Finance",
    items: [
      { label: "Donations", href: "/admin/donations", icon: Wallet },
      { label: "Payments", href: "/admin/payments", icon: CreditCard },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        label: "Administrators",
        href: "/admin/administrators",
        icon: UserRoundCog,
      },
      { label: "Roles", href: "/admin/roles", icon: ShieldCheck },
      {
        label: "Permissions",
        href: "/admin/permissions",
        icon: ShieldCheck,
      },
      {
        label: "Audit Logs",
        href: "/admin/audit-logs",
        icon: ClipboardList,
      },
    ],
  },
  {
    label: "Settings",
    items: [
      {
        label: "Organization",
        href: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface md:flex md:flex-col">
      {/* Brand */}
      <div className="relative border-b border-border px-5 py-5">
        <div
          aria-hidden="true"
          className="absolute left-0 top-0 h-full w-1 bg-chitkaar-yellow"
        />

        <Link
          href="/admin"
          className="group flex items-center gap-3 rounded-lg outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chitkaar-magenta text-sm font-black tracking-tight text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            C
          </div>

          <div className="min-w-0">
            <p className="truncate text-base font-bold tracking-tight text-foreground">
              Chitkaar
            </p>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-muted">
              Administration
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto px-3 py-5"
      >
        <div className="space-y-6">
          {navigation.map((section) => {
            if (section.href) {
              const Icon = section.icon;
              const active = isActivePath(pathname, section.href);

              return (
                <div key={section.label}>
                  <Link
                    href={section.href}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold",
                      "transition-all duration-200",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chitkaar-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                      active
                        ? "bg-chitkaar-teal-soft text-chitkaar-teal-dark dark:text-chitkaar-teal"
                        : "text-foreground-muted hover:bg-surface-muted hover:text-foreground",
                    ].join(" ")}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-chitkaar-teal"
                      />
                    )}

                    <Icon
                      className={[
                        "size-[18px] shrink-0 transition-transform duration-200",
                        active
                          ? "text-chitkaar-teal"
                          : "text-foreground-muted group-hover:scale-105 group-hover:text-foreground",
                      ].join(" ")}
                      aria-hidden="true"
                    />

                    <span>{section.label}</span>

                    <ChevronRight
                      className={[
                        "ml-auto size-4 transition-transform duration-200",
                        active
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60",
                      ].join(" ")}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              );
            }

            return (
              <div key={section.label}>
                <div className="mb-2 px-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground-muted">
                    {section.label}
                  </p>
                </div>

                <div className="space-y-1">
                  {section.items?.map((item) => {
                    const Icon = item.icon;
                    const active = isActivePath(pathname, item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={[
                          "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm",
                          "transition-all duration-200",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chitkaar-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                          active
                            ? "bg-chitkaar-magenta-soft font-semibold text-chitkaar-magenta dark:text-pink-300"
                            : "text-foreground-muted hover:bg-surface-muted hover:text-foreground",
                        ].join(" ")}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-chitkaar-magenta"
                          />
                        )}

                        <Icon
                          className={[
                            "size-[17px] shrink-0 transition-all duration-200",
                            active
                              ? "text-chitkaar-magenta dark:text-pink-300"
                              : "text-foreground-muted group-hover:scale-105 group-hover:text-foreground",
                          ].join(" ")}
                          aria-hidden="true"
                        />

                        <span className="truncate">{item.label}</span>

                        <ChevronRight
                          className={[
                            "ml-auto size-3.5 transition-all duration-200",
                            active
                              ? "translate-x-0 opacity-100"
                              : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-50",
                          ].join(" ")}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Bottom brand/status area */}
      <div className="border-t border-border p-3">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-muted px-4 py-3">
          <div
            aria-hidden="true"
            className="absolute -right-5 -top-6 h-16 w-16 rounded-full bg-chitkaar-yellow-soft blur-xl"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-8 -left-5 h-16 w-16 rounded-full bg-chitkaar-teal-soft blur-xl"
          />

          <div className="relative flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-chitkaar-yellow text-chitkaar-black">
              <Sparkles className="size-4" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground">
                Chitkaar 2.0
              </p>
              <p className="truncate text-[10px] text-foreground-muted">
                Empowering through action
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}