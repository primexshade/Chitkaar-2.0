"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RlsAuditPage() {
  const [result, setResult] = useState("Not tested");
  const [loading, setLoading] = useState(false);

  async function testAnonymousRead() {
    setLoading(true);
    setResult("Testing...");

    try {
      const supabase = createClient();

      const { data, error, count } = await supabase
        .from("event_registrations")
        .select("id", { count: "exact", head: true });

      if (error) {
        setResult(
          `Request failed: ${error.code ?? "unknown"} — ${error.message}`,
        );
      } else {
        setResult(
          `Request succeeded. Count returned: ${count ?? 0}. No registration rows were fetched.`,
        );
      }
    } catch {
      setResult("The request failed before a response was received.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">Registration RLS Audit</h1>

      <p className="mt-3">
        This test sends a read-only request and does not retrieve registration
        details or modify data.
      </p>

      <button
        type="button"
        onClick={testAnonymousRead}
        disabled={loading}
        className="mt-6 rounded-md border px-4 py-2 disabled:opacity-50"
      >
        {loading ? "Testing..." : "Test anonymous read"}
      </button>

      <pre className="mt-6 whitespace-pre-wrap rounded-md border p-4">
        {result}
      </pre>
    </main>
  );
}
