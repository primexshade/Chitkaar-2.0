import { notFound } from "next/navigation";
import { MediaForm } from "@/components/admin/media/media-form";
import { mediaAdminContext } from "@/lib/admin/media";

export default async function EditMediaPage({ params }: { params: Promise<{ id: string }> }) {
  const context = await mediaAdminContext();
  if (!context.user) return <p role="alert">You cannot manage media with this account.</p>;
  const { id } = await params;
  const { data: media, error } = await context.supabase.from("gallery_media").select("id,title,file_reference,caption,alt_text,media_type,status").eq("id", id).maybeSingle();
  if (error) return <p role="alert">Unable to load the media.</p>;
  if (!media) notFound();
  return <MediaForm media={media} />;
}
