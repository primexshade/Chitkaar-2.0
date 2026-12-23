"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";

type Media = { id: string; title: string | null; file_reference: string; caption: string | null; alt_text: string | null; media_type: string; status: string };

export function MediaForm({ media }: { media?: Media }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true); setError("");
    try {
      const response = await fetch(media ? `/api/admin/media/${media.id}` : "/api/admin/media", { method: media ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save media.");
      router.push("/admin/media"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save media."); setSaving(false); }
  }
  return <div className="mx-auto max-w-4xl space-y-6"><Link href="/admin/media" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-foreground-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All media</Link><h1 className="text-3xl font-bold">{media ? "Edit media" : "New media"}</h1><form onSubmit={submit} className="space-y-5 rounded-lg border border-border bg-surface p-6 sm:p-8"><p className="text-sm leading-6 text-foreground-muted">Add a public link to approved media or coverage. This editor does not upload files. Only published items appear on the website.</p><label className="block text-sm font-semibold">Title<input className="admin-input mt-2" name="title" required maxLength={200} defaultValue={media?.title ?? ""} /></label><label className="block text-sm font-semibold">Public media link<input className="admin-input mt-2" name="file_reference" type="url" required maxLength={2048} placeholder="https://example.com/..." defaultValue={media?.file_reference} /><span className="mt-2 block font-normal text-foreground-muted">Use an accessible http or https URL.</span></label><label className="block text-sm font-semibold">Description<textarea className="admin-input mt-2 resize-y" name="caption" rows={3} maxLength={1000} defaultValue={media?.caption ?? ""} /></label><label className="block text-sm font-semibold">Image description <span className="font-normal text-foreground-muted">(optional)</span><input className="admin-input mt-2" name="alt_text" maxLength={500} defaultValue={media?.alt_text ?? ""} /></label><div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-semibold">Media type<select className="admin-input mt-2" name="media_type" defaultValue={media?.media_type ?? "other"}><option value="image">Image</option><option value="video">Video</option><option value="audio">Audio</option><option value="other">Other / coverage</option></select></label><label className="block text-sm font-semibold">Status<select className="admin-input mt-2" name="status" defaultValue={media?.status ?? "draft"}><option value="draft">Draft</option><option value="review">Review</option><option value="approved">Approved</option><option value="published">Published</option><option value="archived">Archived</option></select></label></div>{error && <p role="alert" className="text-sm text-error">{error}</p>}<button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-chitkaar-magenta px-5 text-sm font-semibold text-white hover:bg-chitkaar-magenta-dark disabled:opacity-60">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Saving..." : "Save media"}</button></form></div>;
}
