import { createClient } from "@/lib/supabase/server";

export default async function ContactsPage() {
  const supabase = await createClient();
  const { data: allowed, error: permissionError } = await supabase.rpc("has_permission", { required_permission: "manage_contact_submissions" });
  if (permissionError || !allowed) return <div role="alert" className="mx-auto max-w-5xl"><h1 className="text-2xl font-bold">Access denied</h1><p className="mt-3 text-foreground-muted">You do not have permission to view contact messages.</p></div>;
  const { data: messages, error } = await supabase.from("contact_submissions").select("id,name,email,subject,message,created_at").order("created_at", { ascending: false });

  return <div className="mx-auto max-w-5xl"><h1 className="text-3xl font-bold">Contact messages</h1><p className="mt-2 text-sm text-foreground-muted">Messages sent through the website.</p>{error ? <p role="alert" className="mt-8 text-error">Unable to load messages.</p> : messages?.length ? <div className="mt-8 divide-y divide-border border-y border-border">{messages.map((message) => <article key={message.id} className="py-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold break-words">{message.subject || "No subject"}</h2><p className="mt-1 text-sm text-foreground-muted break-all">{message.name} · {message.email}</p></div><time dateTime={message.created_at} className="text-xs text-foreground-muted">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(message.created_at))}</time></div><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">{message.message}</p><a href={`mailto:${encodeURIComponent(message.email)}`} className="mt-4 inline-block text-sm font-semibold text-chitkaar-magenta">Reply by email</a></article>)}</div> : <p className="mt-8 text-foreground-muted">No messages yet.</p>}</div>;
}
