import { redirect } from "next/navigation";
import Link from "next/link";

import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { createClient } from "@/lib/supabase/server";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/admin/login");
  }

  const { data: adminUser, error: adminError } = await supabase
    .from("admin_users")
    .select(
      `
        id,
        name,
        email,
        status,
        roles (
          code,
          name
        )
      `,
    )
    .eq("id", user.id)
    .single();

  if (adminError || !adminUser || adminUser.status !== "active") {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">Access Denied</h1>
          <p className="mt-2 text-muted-foreground">
            Your account is authenticated but is not registered as an active
            Chitkaar administrator.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <AdminSidebar />

      <div className="min-h-screen md:pl-64">
        <AdminHeader adminUser={adminUser} />
        <nav aria-label="Mobile admin navigation" className="flex gap-5 overflow-x-auto border-b border-border bg-surface px-6 py-3 text-sm font-semibold md:hidden">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/events">Events</Link>
          <Link href="/admin/programs">Programs</Link>
          <Link href="/admin/stories">Blogs</Link>
          <Link href="/admin/media">Media</Link>
          <Link href="/admin/contacts">Messages</Link>
        </nav>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
