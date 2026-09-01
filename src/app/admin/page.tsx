import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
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
    .select(`
      id,
      name,
      email,
      status,
      roles (
        code,
        name
      )
    `)
    .eq("id", user.id)
    .single();

  if (adminError || !adminUser) {
    return (
      <main>
        <h1>Access Denied</h1>
        <p>Your account is authenticated but is not registered as a Chitkaar administrator.</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Chitkaar Admin</h1>

      <p>Authenticated successfully.</p>

      <pre>
        {JSON.stringify(
          {
            authUserId: user.id,
            email: user.email,
            adminUser,
          },
          null,
          2,
        )}
      </pre>
    </main>
  );
}