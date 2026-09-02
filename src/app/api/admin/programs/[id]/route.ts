import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type ProgramPayload = {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  status?: "draft" | "published";
};

async function getAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, error: "Unauthorized." };
  }

  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id, status")
    .eq("id", user.id)
    .single();

  if (!adminUser || adminUser.status !== "active") {
    return {
      supabase,
      user: null,
      error: "Admin access required.",
    };
  }

  return { supabase, user, error: null };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { supabase, user, error: authError } = await getAdmin();

  if (authError || !user) {
    return NextResponse.json(
      { error: authError ?? "Unauthorized." },
      { status: authError === "Unauthorized." ? 401 : 403 },
    );
  }

  const { id } = await params;
  const body = (await request.json()) as ProgramPayload;

  const title = body.title?.trim();
  const slug = body.slug?.trim();
  const description = body.description?.trim() || null;
  const content = body.content ?? "";
  const status = body.status ?? "draft";

  if (!title || !slug) {
    return NextResponse.json(
      { error: "Title and slug are required." },
      { status: 400 },
    );
  }

  if (!["draft", "published"].includes(status)) {
    return NextResponse.json(
      { error: "Invalid program status." },
      { status: 400 },
    );
  }

  const { data: existingProgram } = await supabase
    .from("programs")
    .select("published_at")
    .eq("id", id)
    .single();

  if (!existingProgram) {
    return NextResponse.json(
      { error: "Program not found." },
      { status: 404 },
    );
  }

  const publishedAt =
    status === "published"
      ? existingProgram.published_at ?? new Date().toISOString()
      : null;

  const { error } = await supabase
    .from("programs")
    .update({
      title,
      slug,
      description,
      content,
      status,
      updated_by: user.id,
      published_at: publishedAt,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "A program with this slug already exists." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
