/* ─────────────────────────────────────────────────────────────────
   Environment access, in one place.

   The whole site is designed to run WITHOUT Supabase configured: the
   content layer falls back to the static seed data. That is what makes
   `git clone && npm run dev` work for a new contributor, keeps CI
   builds green without secrets, and stops a database outage from
   turning the marketing site into an error page.

   So nothing here throws on a missing variable — callers check
   `isSupabaseConfigured` and choose a path.
   ───────────────────────────────────────────────────────────────── */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Public (browser-safe) config is present. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/* Service-role key. Server-only — it bypasses RLS entirely.

   Deliberately read through a function rather than exported as a
   constant: a module-level export is trivially imported into a client
   component by accident, and Next only guards names prefixed with
   NEXT_PUBLIC_. The runtime guard below is the real protection. */
export function getServiceRoleKey(): string | null {
  if (typeof window !== "undefined") {
    throw new Error(
      "getServiceRoleKey() was called in the browser. This key bypasses row level security and must never reach the client.",
    );
  }
  return process.env.SUPABASE_SERVICE_ROLE_KEY || null;
}

export function hasServiceRole(): boolean {
  return typeof window === "undefined" && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Public base URL of the storage bucket, for building image src values. */
export const STORAGE_BUCKET = "media";

export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  // Already an absolute URL — someone pasted a link instead of uploading.
  if (/^https?:\/\//i.test(path)) return path;
  if (!SUPABASE_URL) return null;
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path.replace(/^\/+/, "")}`;
}
