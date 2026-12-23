import { notFound } from "next/navigation";
import { StoryForm } from "@/components/admin/stories/story-form";
import { storyAdminContext } from "@/lib/admin/story";

export default async function EditStoryPage({ params }: { params: Promise<{ id: string }> }) {
  const context = await storyAdminContext();
  if (!context.user) return <p role="alert">You cannot manage blogs with this account.</p>;
  const { id } = await params;
  const { data: story, error } = await context.supabase.from("stories").select("id,title,slug,summary,content,status").eq("id", id).maybeSingle();
  if (error) return <p role="alert">Unable to load the blog.</p>;
  if (!story) notFound();
  return <StoryForm story={story} />;
}
