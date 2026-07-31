"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertAdmin, assertOwner, NotAuthorisedError } from "@/lib/auth/guards";
import { resourceByKey, type Field, type Resource } from "@/lib/admin/resources";
import { untyped } from "@/lib/admin/db";

/* ─────────────────────────────────────────────────────────────────
   Generic CRUD actions.

   Writes go through the REQUEST-SCOPED client, not the service role.
   That means every insert and update is still checked by RLS — the
   guard above is defence in depth, not the only lock. If the guard were
   ever bypassed the database would still refuse the write.
   ───────────────────────────────────────────────────────────────── */

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

/** Public routes that show database content. */
const PUBLIC_PATHS = ["/", "/about", "/contact"];

function revalidatePublic() {
  for (const path of PUBLIC_PATHS) revalidatePath(path);
}

/* ── Form value coercion ─────────────────────────────────────────── */

function coerce(field: Field, form: FormData): unknown {
  const raw = form.get(field.name);

  switch (field.type) {
    case "boolean":
      // An unchecked checkbox submits nothing at all.
      return form.get(field.name) === "on" || raw === "true";

    case "number": {
      const s = typeof raw === "string" ? raw.trim() : "";
      if (s === "") return null;
      const n = Number(s);
      return Number.isFinite(n) ? n : null;
    }

    case "datetime": {
      const s = typeof raw === "string" ? raw.trim() : "";
      if (!s) return null;
      // <input type="datetime-local"> has no zone. The admin labels these
      // fields "(UTC)", so interpret them as UTC rather than as the
      // editor's local time — otherwise a fixture time shifts depending
      // on who typed it.
      const iso = s.length === 16 ? `${s}:00Z` : s.endsWith("Z") ? s : `${s}Z`;
      const parsed = Date.parse(iso);
      return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
    }

    case "date": {
      const s = typeof raw === "string" ? raw.trim() : "";
      return s || null;
    }

    case "string-list": {
      const s = typeof raw === "string" ? raw : "";
      return s
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    }

    case "kv-list": {
      // Serialised as JSON by the client field editor.
      const s = typeof raw === "string" ? raw.trim() : "";
      if (!s) return [];
      try {
        const parsed = JSON.parse(s);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    default: {
      const s = typeof raw === "string" ? raw.trim() : "";
      return s === "" ? null : s;
    }
  }
}

function buildPayload(resource: Resource, form: FormData, { isCreate }: { isCreate: boolean }) {
  const payload: Record<string, unknown> = {};

  for (const field of resource.fields) {
    // Generated ids are never editable after creation.
    if (field.name === "id" && !resource.manualId) continue;
    if (field.name === "id" && !isCreate && resource.manualId) continue;

    payload[field.name] = coerce(field, form);
  }

  return payload;
}

function validate(resource: Resource, payload: Record<string, unknown>): string | null {
  for (const field of resource.fields) {
    if (!field.required) continue;
    if (!(field.name in payload)) continue;

    const value = payload[field.name];
    const missing =
      value === null ||
      value === undefined ||
      (typeof value === "string" && value.trim() === "");

    if (missing) return `${field.label} is required.`;
  }

  /* Mirrors the database CHECK constraint. Catching it here produces a
     readable message instead of a raw Postgres constraint violation. */
  if (resource.table === "matches" && payload.status === "result") {
    if (payload.score_kon === null || payload.score_opp === null) {
      return "A finished fixture needs both scores.";
    }
  }

  return null;
}

/** Turn Postgres errors into something an editor can act on. */
function humanise(error: { code?: string; message: string; details?: string }): string {
  switch (error.code) {
    case "23505":
      if (error.message.includes("articles_single_featured_idx")) {
        return "Another article is already featured. Un-feature that one first.";
      }
      return "That value has to be unique, and something already uses it. Check the slug.";
    case "23503":
      return "That references something that doesn't exist — check the division.";
    case "23514":
      return "The database rejected that combination of values.";
    case "42501":
      return "Your account isn't allowed to make that change.";
    default:
      return error.message;
  }
}

async function guard(resource: Resource) {
  if (resource.ownerOnly) return assertOwner();
  return assertAdmin();
}

/* ── Actions ─────────────────────────────────────────────────────── */

export async function createRecord(
  resourceKey: string,
  form: FormData,
): Promise<ActionResult> {
  const resource = resourceByKey(resourceKey);
  if (!resource) return { ok: false, error: "Unknown resource." };

  try {
    await guard(resource);
  } catch (e) {
    return { ok: false, error: e instanceof NotAuthorisedError ? e.message : "Not authorised." };
  }

  const payload = buildPayload(resource, form, { isCreate: true });
  const invalid = validate(resource, payload);
  if (invalid) return { ok: false, error: invalid };

  const supabase = untyped(await createSupabaseServerClient());
  const { data, error } = await supabase
    .from(resource.table)
    .insert(payload)
    .select("id")
    .single();

  if (error) return { ok: false, error: humanise(error) };

  revalidatePublic();
  revalidatePath(`/admin/${resource.key}`);
  return { ok: true, id: String((data as { id: string }).id) };
}

export async function updateRecord(
  resourceKey: string,
  id: string,
  form: FormData,
): Promise<ActionResult> {
  const resource = resourceByKey(resourceKey);
  if (!resource) return { ok: false, error: "Unknown resource." };

  try {
    await guard(resource);
  } catch (e) {
    return { ok: false, error: e instanceof NotAuthorisedError ? e.message : "Not authorised." };
  }

  const payload = buildPayload(resource, form, { isCreate: false });
  const invalid = validate(resource, payload);
  if (invalid) return { ok: false, error: invalid };

  const supabase = untyped(await createSupabaseServerClient());
  const { error } = await supabase.from(resource.table).update(payload).eq("id", id);

  if (error) return { ok: false, error: humanise(error) };

  revalidatePublic();
  revalidatePath(`/admin/${resource.key}`);
  revalidatePath(`/admin/${resource.key}/${id}`);
  return { ok: true, id };
}

export async function deleteRecord(resourceKey: string, id: string): Promise<ActionResult> {
  const resource = resourceByKey(resourceKey);
  if (!resource) return { ok: false, error: "Unknown resource." };
  if (resource.singleton) return { ok: false, error: "This record can't be deleted." };

  try {
    const admin = await guard(resource);
    // Deleting your own admin row locks you out of the panel entirely.
    if (resource.table === "admins" && admin.id === id) {
      return { ok: false, error: "You can't remove your own admin access." };
    }
  } catch (e) {
    return { ok: false, error: e instanceof NotAuthorisedError ? e.message : "Not authorised." };
  }

  const supabase = untyped(await createSupabaseServerClient());
  const { error } = await supabase.from(resource.table).delete().eq("id", id);

  if (error) return { ok: false, error: humanise(error) };

  revalidatePublic();
  revalidatePath(`/admin/${resource.key}`);
  return { ok: true };
}

/* ── Contact inbox ───────────────────────────────────────────────── */

export async function setSubmissionStatus(
  id: string,
  status: "new" | "read" | "archived",
): Promise<ActionResult> {
  try {
    await assertAdmin();
  } catch (e) {
    return { ok: false, error: e instanceof NotAuthorisedError ? e.message : "Not authorised." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contact_submissions").update({ status }).eq("id", id);
  if (error) return { ok: false, error: humanise(error) };

  revalidatePath("/admin/inbox");
  return { ok: true };
}

export async function deleteSubmission(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
  } catch (e) {
    return { ok: false, error: e instanceof NotAuthorisedError ? e.message : "Not authorised." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
  if (error) return { ok: false, error: humanise(error) };

  revalidatePath("/admin/inbox");
  return { ok: true };
}

/* ── Sign out ────────────────────────────────────────────────────── */

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/admin");
}
