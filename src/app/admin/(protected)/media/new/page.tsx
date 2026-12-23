import { MediaForm } from "@/components/admin/media/media-form";
import { mediaAdminContext } from "@/lib/admin/media";

export default async function NewMediaPage() {
  const context = await mediaAdminContext();
  if (!context.user) return <p role="alert">You cannot manage media with this account.</p>;
  return <MediaForm />;
}
