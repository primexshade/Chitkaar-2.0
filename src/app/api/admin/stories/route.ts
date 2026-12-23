import { storyAdminContext, storySchema } from "@/lib/admin/story";

export async function POST(request: Request) {
  const context = await storyAdminContext();
  if (!context.user) return Response.json({ error: context.status === 401 ? "Please sign in." : "Unable to manage stories." }, { status: context.status });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = storySchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Check your story details." }, { status: 400 });
  const { data, error } = await context.supabase.from("stories").insert({ ...parsed.data, summary: parsed.data.summary || null, created_by: context.user.id, updated_by: context.user.id, published_at: parsed.data.status === "published" ? new Date().toISOString() : null }).select("id").single();
  if (error) return Response.json({ error: error.code === "23505" ? "A story with this slug already exists." : "Unable to save the story." }, { status: error.code === "23505" ? 409 : 500 });
  return Response.json({ id: data.id }, { status: 201 });
}
