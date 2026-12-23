import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { mediaAdminContext } from "@/lib/admin/media";

export default async function AdminMediaPage() {
  const context = await mediaAdminContext();
  if (!context.user) return <div role="alert"><h1 className="text-2xl font-semibold">Media unavailable</h1><p className="mt-2 text-foreground-muted">{context.status === 403 ? "You do not have permission to manage media." : "Unable to verify access. Please try again."}</p></div>;
  const { data: items, error } = await context.supabase.from("gallery_media").select("id,title,caption,status,media_type").order("updated_at", { ascending: false });
  return <div className="mx-auto max-w-5xl space-y-8"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-chitkaar-teal-dark dark:text-chitkaar-teal">Content</p><h1 className="mt-2 text-3xl font-bold">Media</h1></div><Link href="/admin/media/new" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-chitkaar-magenta px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> New media</Link></div>{error ? <p role="alert" className="text-error">Unable to load media.</p> : items?.length ? <div className="divide-y divide-border rounded-lg border border-border bg-surface">{items.map((item) => <Link key={item.id} href={`/admin/media/${item.id}`} className="flex items-start justify-between gap-4 p-5 hover:bg-surface-muted"><div className="min-w-0"><h2 className="break-words font-semibold">{item.title || "Untitled media"}</h2>{item.caption && <p className="mt-2 line-clamp-2 break-words text-sm text-foreground-muted">{item.caption}</p>}<p className="mt-2 text-xs capitalize text-foreground-muted">{item.media_type} · {item.status}</p></div><ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Link>)}</div> : <p className="text-foreground-muted">No media yet. Create a draft to get started.</p>}</div>;
}
