"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function toggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      title="Toggle color theme"
      className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-chitkaar-teal hover:bg-chitkaar-teal-soft hover:shadow-md active:translate-y-0"
    >
      <Sun
        className="hidden h-5 w-5 transition-transform duration-300 group-hover:rotate-45 dark:block"
        aria-hidden="true"
      />

      <Moon
        className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12 dark:hidden"
        aria-hidden="true"
      />
    </button>
  );
}
