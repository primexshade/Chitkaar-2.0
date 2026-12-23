import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().max(160),
  message: z.string().trim().min(10).max(5000),
});

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Please check your message and try again." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Please enter a valid name, email and message (at least 10 characters)." }, { status: 400 });
  const supabase = await createClient();
  const { error } = await supabase.from("contact_submissions").insert({ ...parsed.data, subject: parsed.data.subject || null });
  if (error) {
    console.error("[CONTACT SUBMISSION]", error);
    return Response.json({ error: "We could not send your message. Please try again later." }, { status: 500 });
  }
  return Response.json({ success: true }, { status: 201 });
}
