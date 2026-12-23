import { StoryForm } from "@/components/admin/stories/story-form";
import { storyAdminContext } from "@/lib/admin/story";

export default async function NewStoryPage() {
  const context = await storyAdminContext();
  if (!context.user) return <p role="alert">You cannot manage blogs with this account.</p>;
  return <StoryForm />;
}
