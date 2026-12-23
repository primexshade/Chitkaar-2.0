import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export function publicMediaUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export const mediaSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(200),
  file_reference: z.string().trim().max(2048).refine((value) => publicMediaUrl(value) !== null, "Enter a valid public http or https link."),
  caption: z.string().trim().max(1000),
  alt_text: z.string().trim().max(500),
  media_type: z.enum(["image", "video", "audio", "other"]),
  status: z.enum(["draft", "review", "approved", "published", "archived"]),
});

export async function mediaAdminContext() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null, status: 401 as const };
  const { data: allowed, error: permissionError } = await supabase.rpc("has_permission", { required_permission: "manage_gallery" });
  if (permissionError) return { supabase, user: null, status: 500 as const };
  if (!allowed) return { supabase, user: null, status: 403 as const };
  return { supabase, user, status: 200 as const };
}
