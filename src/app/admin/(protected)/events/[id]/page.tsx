import { notFound } from "next/navigation";

import { EventForm } from "@/components/admin/events/event-form";
import { createClient } from "@/lib/supabase/server";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: event, error } = await supabase
    .from("events")
    .select(
      `
          id,
          title,
          slug,
          description,
          content,
          location,
          start_at,
          time_known,
          end_at,
          registration_status,
          publication_status,
          capacity,
          flyer_path
        `,
    )
    .eq("id", id)
    .single();

  if (error || !event) {
    notFound();
  }

  return <EventForm mode="edit" event={event} />;
}
