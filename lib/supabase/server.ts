import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Database } from "./types";
import { SUPABASE_ANON_KEY, SUPABASE_URL, getServiceRoleKey, isSupabaseConfigured } from "./env";

/* ─────────────────────────────────────────────────────────────────
   Server-side Supabase clients.

   `server-only` at the top is not decoration: it makes importing this
   module from a client component a BUILD error rather than a runtime
   surprise, which matters a lot for the service-role client below.
   ───────────────────────────────────────────────────────────────── */

/**
 * Request-scoped client carrying the visitor's session. Respects RLS,
 * so it sees exactly what that user is allowed to see. Use this for
 * anything user-facing, and for admin reads/writes where you *want*
 * the policies enforced.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          /* Called from a Server Component, where cookies are read-only.
             Harmless: the middleware refreshes the session on every
             request, so the write here is redundant rather than needed. */
        }
      },
    },
  });
}

/**
 * Service-role client. Bypasses RLS completely.
 *
 * Only for work the visitor is not authorised to do but the server is:
 * writing a contact submission, or reading the admin list during a
 * permission check. Never hand its results to an unauthenticated
 * caller without filtering them yourself — RLS is not doing it for you.
 *
 * Returns null when the key isn't set, so callers degrade instead of
 * crashing a build.
 */
export function createSupabaseAdminClient() {
  const key = getServiceRoleKey();
  if (!isSupabaseConfigured || !key) return null;

  return createClient<Database>(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Read-only client with no session, for public content on cached pages.
 * Skips the cookie plumbing so a page using it can still be statically
 * rendered.
 */
export function createSupabasePublicClient() {
  if (!isSupabaseConfigured) return null;
  return createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/* Both wrapped in React `cache()`: the panel layout and the page inside
   it each call requireAdmin(), and without deduping that is two auth
   round trips and two database queries per request instead of one. */

/** The signed-in user, or null. */
export const getSessionUser = cache(async () => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/**
 * The signed-in user's admin record, or null if they aren't one.
 *
 * Reads through the service-role client on purpose. The `admins` select
 * policy requires `is_admin()`, so a non-admin querying it with their
 * own session gets an empty result — indistinguishable from "row is
 * missing". Checking as the server gives an unambiguous answer.
 */
export const getAdminProfile = cache(async () => {
  const user = await getSessionUser();
  if (!user) return null;

  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from("admins")
    .select("id, email, full_name, role, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  return data ?? null;
});
