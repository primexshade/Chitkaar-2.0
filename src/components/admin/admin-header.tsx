"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";

import { ThemeToggle } from "@/components/ui/theme-toggle";

type AdminUser = {
  name: string;
  email: string;
  roles: {
    code: string;
    name: string;
  }[];
};

type AdminHeaderProps = {
  adminUser: AdminUser;
};

export function AdminHeader({ adminUser }: AdminHeaderProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      const response = await fetch("/admin/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to sign out.");
      }

      router.push("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("[ADMIN LOGOUT]", error);
      setIsSigningOut(false);
    }
  }

  return (
    <header className="flex items-center justify-between border-b border-border bg-background px-6 py-4">
      <div>
        <p className="text-sm text-muted-foreground">
          Chitkaar Administration
        </p>

        <h1 className="text-xl font-semibold text-foreground">
          Hi, {adminUser.name} 👋
        </h1>

        <p className="text-sm text-muted-foreground">
          {adminUser.roles[0]?.name}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-foreground">
            {adminUser.name}
          </p>

          <p className="text-xs text-muted-foreground">
            {adminUser.email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={isSigningOut ? "Signing out" : "Sign out"}
          title={isSigningOut ? "Signing out..." : "Sign out"}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}