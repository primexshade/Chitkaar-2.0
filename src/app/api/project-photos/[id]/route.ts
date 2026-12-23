import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return new Response(null, { status: 404 });
  const supabase = await createClient();
  const { data: photo, error } = await supabase.from("project_photos").select("storage_path").eq("id", id).maybeSingle();
  if (error || !photo) return new Response(null, { status: 404 });
  const { data: image, error: storageError } = await supabase.storage.from("project-photos").download(photo.storage_path);
  if (storageError || !image) return new Response(null, { status: 404 });
  return new Response(image, { headers: { "Content-Type": image.type || "application/octet-stream", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
