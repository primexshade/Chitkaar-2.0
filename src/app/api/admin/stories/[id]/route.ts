import { storyAdminContext, storySchema } from "@/lib/admin/story";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await storyAdminContext();
  if (!context.user) return Response.json({ error: context.status === 401 ? "Please sign in." : "Unable to manage stories." }, { status: context.status });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = storySchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Check your story details." }, { status: 400 });
  const { id } = await params;
  const { data: existing, error: readError } = await context.supabase.from("stories").select("published_at").eq("id", id).maybeSingle();
  if (readError) return Response.json({ error: "Unable to load the story." }, { status: 500 });
  if (!existing) return Response.json({ error: "Story not found." }, { status: 404 });
  const publishedAt = parsed.data.status === "published" ? existing.published_at ?? new Date().toISOString() : null;
  const { data, error } = await context.supabase.from("stories").update({ ...parsed.data, summary: parsed.data.summary || null, updated_by: context.user.id, published_at: publishedAt }).eq("id", id).select("id").maybeSingle();
  if (error) return Response.json({ error: error.code === "23505" ? "A story with this slug already exists." : "Unable to save the story." }, { status: error.code === "23505" ? 409 : 500 });
  if (!data) return Response.json({ error: "Story not found." }, { status: 404 });
  return Response.json({ id: data.id });
}
