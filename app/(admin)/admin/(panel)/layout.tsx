import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { redirect } from "next/navigation";

/* ─────────────────────────────────────────────────────────────────
   Authenticated shell.

   Wraps every panel route and nothing else — crucially NOT the login
   screen, so navigating in from login mounts this fresh and the nav
   always reflects the session that just started.

   `force-dynamic` because the whole thing is per-user; there is nothing
   here worth caching.
   ───────────────────────────────────────────────────────────────── */

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) redirect("/admin/login");

  // Redirects on its own if there's no session or no admin row.
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminNav admin={admin} />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}
