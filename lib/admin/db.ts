import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

/* ─────────────────────────────────────────────────────────────────
   Escape hatch for the generic admin CRUD.

   The typed client resolves `.from("players")` to that table's exact
   Row/Insert types — which is what you want everywhere else, and
   exactly what cannot work here. The admin routes pass a table name
   that is only known at runtime, so `.from(resource.table)` widens to
   a union of all eighteen tables and no single payload shape can
   satisfy it. Same for `.select()` with a computed column list.

   So this drops to an untyped view of the SAME client. What it does
   NOT drop:
   · the auth guard in the calling action
   · row level security in the database
   · the field validation in buildPayload/validate

   Deliberately confined to lib/admin — nothing outside the generic
   CRUD paths should import it.
   ───────────────────────────────────────────────────────────────── */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type UntypedClient = SupabaseClient<any, "public", any>;

export function untyped(client: SupabaseClient<Database>): UntypedClient {
  return client as unknown as UntypedClient;
}
