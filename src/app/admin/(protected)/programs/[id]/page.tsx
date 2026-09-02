import { notFound } from "next/navigation";

import { ProgramForm } from "@/components/admin/programs/program-form";
import { createClient } from "@/lib/supabase/server";

export default async function EditProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: program, error } = await supabase
    .from("programs")
    .select(
      `
        id,
        title,
        slug,
        description,
        content,
        status
      `,
    )
    .eq("id", id)
    .single();

  if (error || !program) {
    notFound();
  }

  return <ProgramForm mode="edit" program={program} />;
}
