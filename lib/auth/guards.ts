import "server-only";
import { redirect } from "next/navigation";
import { getAdminProfile, getSessionUser } from "@/lib/supabase/server";
import type { AdminRow } from "@/lib/supabase/types";

/* ─────────────────────────────────────────────────────────────────
   Server-side authorisation.

   The middleware only checks "is anybody signed in" — it deliberately
   does not hit the database on every request. These guards do the real
   check, and every admin page and server action calls one.

   Three independent layers, on purpose: middleware (cheap redirect),
   these guards (page/action level), and RLS (the database itself). A
   bug in any one of them is not sufficient to leak write access.
   ───────────────────────────────────────────────────────────────── */

export class NotAuthorisedError extends Error {
  constructor(message = "You do not have permission to do that.") {
    super(message);
    this.name = "NotAuthorisedError";
  }
}

/**
 * Page guard: redirects rather than throwing.
 *
 * Distinguishes the two failure modes, because they need different
 * messages. Signed out is the ordinary case and deserves no error at
 * all; signed in without an admin row means the account exists but was
 * never granted access, which is worth saying out loud.
 */
export async function requireAdmin(): Promise<AdminRow> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");

  const admin = await getAdminProfile();
  if (!admin) redirect("/admin/login?error=forbidden");
  return admin;
}

export async function requireOwner(): Promise<AdminRow> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin?error=owner-only");
  return admin;
}

/** Action guard: throws, so the caller can return a form error. */
export async function assertAdmin(): Promise<AdminRow> {
  const admin = await getAdminProfile();
  if (!admin) throw new NotAuthorisedError("You need to be signed in as an admin.");
  return admin;
}

export async function assertOwner(): Promise<AdminRow> {
  const admin = await assertAdmin();
  if (admin.role !== "owner") {
    throw new NotAuthorisedError("Only owners can change the admin list.");
  }
  return admin;
}
