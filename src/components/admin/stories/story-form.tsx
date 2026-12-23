"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";

type Story = { id: string; title: string; slug: string; summary: string | null; content: string; status: string };

export function StoryForm({ story }: { story?: Story }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true); setError("");
    try {
      const response = await fetch(story ? `/api/admin/stories/${story.id}` : "/api/admin/stories", { method: story ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save the story.");
      router.push("/admin/stories"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save the story."); setSaving(false); }
  }
  return <div className="mx-auto max-w-4xl space-y-6"><Link href="/admin/stories" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-foreground-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All blogs</Link><h1 className="text-3xl font-bold">{story ? "Edit blog" : "New blog"}</h1><form onSubmit={submit} className="space-y-5 rounded-lg border border-border bg-surface p-6 sm:p-8"><div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-semibold">Title<input className="admin-input mt-2" name="title" required maxLength={200} defaultValue={story?.title} /></label><label className="block text-sm font-semibold">Slug<input className="admin-input mt-2" name="slug" required maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers and hyphens." defaultValue={story?.slug} /></label></div><label className="block text-sm font-semibold">Summary<textarea className="admin-input mt-2 resize-y" name="summary" rows={3} maxLength={1000} defaultValue={story?.summary ?? ""} /></label><label className="block text-sm font-semibold">Content<textarea className="admin-input mt-2 resize-y" name="content" rows={12} maxLength={50000} defaultValue={story?.content ?? ""} /></label><label className="block text-sm font-semibold">Status<select className="admin-input mt-2" name="status" defaultValue={story?.status ?? "draft"}><option value="draft">Draft</option><option value="review">Review</option><option value="approved">Approved</option><option value="published">Published</option><option value="archived">Archived</option></select></label>{error && <p role="alert" className="text-sm text-error">{error}</p>}<button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-chitkaar-magenta px-5 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark disabled:opacity-60">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Saving..." : "Save blog"}</button></form></div>;
}
