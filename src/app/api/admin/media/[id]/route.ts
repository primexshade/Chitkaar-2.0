import { mediaAdminContext, mediaSchema } from "@/lib/admin/media";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await mediaAdminContext();
  if (!context.user) return Response.json({ error: "Unable to manage media." }, { status: context.status });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = mediaSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Check the media details." }, { status: 400 });
  const { id } = await params;
  const { data, error } = await context.supabase.from("gallery_media").update({ ...parsed.data, caption: parsed.data.caption || null, alt_text: parsed.data.alt_text || null }).eq("id", id).select("id").maybeSingle();
  if (error) return Response.json({ error: "Unable to save media." }, { status: 500 });
  if (!data) return Response.json({ error: "Media not found." }, { status: 404 });
  return Response.json({ id: data.id });
}
