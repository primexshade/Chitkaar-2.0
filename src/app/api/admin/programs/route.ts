import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type ProgramPayload = {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  status?: "draft" | "published";
};

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 },
    );
  }

  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id, status")
    .eq("id", user.id)
    .single();

  if (!adminUser || adminUser.status !== "active") {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: 403 },
    );
  }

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

  const { data, error } = await supabase
    .from("programs")
    .insert({
      title,
      slug,
      description,
      content,
      status,
      created_by: user.id,
      updated_by: user.id,
      published_at: status === "published" ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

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

  return NextResponse.json({ id: data.id }, { status: 201 });
}
