"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

type Photo = { id: string; storage_path: string; alt_text: string };
const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function ProjectPhotos({ programId }: { programId: string }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.from("project_photos").select("id,storage_path,alt_text").eq("program_id", programId).order("created_at", { ascending: true }).order("id", { ascending: true }).then(({ data, error }) => {
      if (!active) return;
      if (error) setError("Unable to load project photos. Check that the project photo database setup has been applied.");
      else { setPhotos(data ?? []); setAvailable(true); }
      setLoading(false);
    });
    return () => { active = false; };
  }, [programId]);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !available) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const file = values.get("photo");
    const alt = String(values.get("alt") ?? "").trim();
    if (!(file instanceof File) || !extensions[file.type] || file.size === 0 || file.size > 10 * 1024 * 1024 || !alt || alt.length > 500) {
      setError("Choose a JPEG, PNG or WebP image up to 10 MB and provide an image description."); return;
    }
    setBusy(true); setError(""); setMessage("");
    const supabase = createClient();
    const path = `${programId}/${crypto.randomUUID()}.${extensions[file.type]}`;
    try {
      const { error: uploadError } = await supabase.storage.from("project-photos").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error("Unable to upload the photo. Please try again.");
      const { data, error: insertError } = await supabase.from("project_photos").insert({ program_id: programId, storage_path: path, alt_text: alt }).select("id,storage_path,alt_text").single();
      if (insertError) { await supabase.storage.from("project-photos").remove([path]); throw new Error("Unable to attach the photo. Please try again."); }
      setPhotos((current) => [...current, data]); form.reset(); setMessage("Photo added.");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to upload the photo."); }
    finally { setBusy(false); }
  }

  async function remove(photo: Photo) {
    if (busy) return;
    setBusy(true); setError(""); setMessage("");
    const supabase = createClient();
    try {
      const { data, error: deleteError } = await supabase.from("project_photos").delete().eq("id", photo.id).eq("program_id", programId).select("id").maybeSingle();
      if (deleteError || !data) throw new Error("Unable to remove the photo. Please try again.");
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
      const { error: storageError } = await supabase.storage.from("project-photos").remove([photo.storage_path]);
      if (storageError) { setError("The photo was detached, but its stored file could not be removed."); return; }
      setMessage("Photo removed.");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to remove the photo."); }
    finally { setBusy(false); }
  }

  return <section aria-labelledby="project-photos-heading" className="space-y-5 rounded-3xl border border-border bg-surface p-6 sm:p-8"><div><h2 id="project-photos-heading" className="text-2xl font-bold">Project photos</h2><p className="mt-2 text-sm leading-6 text-foreground-muted">Add JPEG, PNG or WebP photos up to 10 MB each. The first photo is used on the project card. Photos are visible publicly only when the project is published.</p></div>{loading ? <p>Loading photos…</p> : photos.length ? <ul className="grid gap-4 sm:grid-cols-2">{photos.map((photo, index) => <li key={photo.id} className="min-w-0 rounded-xl border border-border p-3"><Image src={`/api/project-photos/${photo.id}`} alt={photo.alt_text} width={800} height={600} unoptimized className="aspect-[4/3] w-full rounded-lg object-cover" /><p className="mt-2 break-words text-sm">{photo.alt_text}{index === 0 ? " (cover)" : ""}</p><button type="button" disabled={busy} onClick={() => remove(photo)} className="mt-2 min-h-11 text-sm font-semibold text-chitkaar-magenta disabled:opacity-60">Remove photo</button></li>)}</ul> : available ? <p className="text-sm text-foreground-muted">No photos added yet.</p> : null}<form onSubmit={upload} className="space-y-4 border-t border-border pt-5"><label className="block text-sm font-semibold">Photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required className="admin-input mt-2" /></label><label className="block text-sm font-semibold">Image description<input name="alt" required maxLength={500} className="admin-input mt-2" /><span className="mt-1 block font-normal text-foreground-muted">Describe the photo for people using screen readers.</span></label><button type="submit" disabled={busy || loading || !available} className="min-h-11 rounded-xl bg-chitkaar-magenta px-5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Please wait…" : "Add photo"}</button></form>{message && <p role="status" className="text-sm">{message}</p>}{error && <p role="alert" className="text-sm text-error">{error}</p>}</section>;
}
