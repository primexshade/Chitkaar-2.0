import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export const storySchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  slug: z.string().trim().min(1, "Slug is required.").max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens for the slug."),
  summary: z.string().trim().max(1000),
  content: z.string().trim().max(50000),
  status: z.enum(["draft", "review", "approved", "published", "archived"]),
});

export async function storyAdminContext() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null, status: 401 as const };
  const { data: allowed, error: permissionError } = await supabase.rpc("has_permission", { required_permission: "manage_stories" });
  if (permissionError) return { supabase, user: null, status: 500 as const };
  if (!allowed) return { supabase, user: null, status: 403 as const };
  return { supabase, user, status: 200 as const };
}
