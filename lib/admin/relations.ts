import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { untyped } from "./db";
import type { Resource } from "./resources";

/**
 * Resolve any `optionsFrom` fields into concrete select options.
 * One query per referenced table, deduplicated.
 */
export async function loadRelationOptions(resource: Resource) {
  const needed = resource.fields.filter((f) => f.optionsFrom);
  if (!needed.length) return {};

  const supabase = untyped(await createSupabaseServerClient());
  const result: Record<string, { value: string; label: string }[]> = {};

  await Promise.all(
    needed.map(async (field) => {
      const spec = field.optionsFrom!;
      const { data, error } = await supabase
        .from(spec.table)
        .select(`${spec.value}, ${spec.label}`)
        .order(spec.label);

      if (error || !data) {
        result[field.name] = [];
        return;
      }

      result[field.name] = (data as unknown as Record<string, unknown>[]).map((row) => ({
        value: String(row[spec.value]),
        label: String(row[spec.label] ?? row[spec.value]),
      }));
    }),
  );

  return result;
}
