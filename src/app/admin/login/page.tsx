"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function redirectAuthenticatedUser() {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (isMounted && session) {
        router.replace("/admin");
        router.refresh();
      }
    }

    redirectAuthenticatedUser();

    return () => {
      isMounted = false;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
      <Link href="/" aria-label="Chitkaar home"><Image src="/brand/logo.png" alt="Chitkaar" width={2172} height={724} className="mb-10 h-auto w-44" priority /></Link>
      <div className="rounded-lg border border-border bg-surface p-6 shadow-soft sm:p-8">
      <p className="text-sm font-semibold text-chitkaar-teal-dark dark:text-chitkaar-teal">Administration</p>
      <h1 className="mt-2 text-2xl font-bold">Sign in</h1>
      <p className="mt-2 text-sm text-foreground-muted">Access your Chitkaar workspace.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="text-sm font-semibold">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            className="admin-input mt-2"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="text-sm font-semibold">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className="admin-input mt-2"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error && <p role="alert" className="text-sm text-error">{error}</p>}

        <button type="submit" disabled={loading} className="min-h-11 w-full rounded-lg bg-chitkaar-magenta px-4 font-semibold text-white hover:bg-chitkaar-magenta-dark disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      </div>
      <Link href="/" className="mt-6 inline-block text-sm font-medium text-foreground-muted hover:text-foreground">Back to website</Link>
      </div>
    </main>
  );
}
