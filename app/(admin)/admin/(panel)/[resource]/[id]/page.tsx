import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, requireOwner } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resourceByKey } from "@/lib/admin/resources";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { loadRelationOptions } from "@/lib/admin/relations";

export const dynamic = "force-dynamic";

export default async function EditRecordPage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>;
}) {
  const { resource: key, id } = await params;
  const resource = resourceByKey(key);
  if (!resource) notFound();

  if (resource.ownerOnly) await requireOwner();
  else await requireAdmin();

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from(resource.table).select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const relationOptions = await loadRelationOptions(resource);
  const record = data as Record<string, unknown>;
  const title = String(record[resource.titleField] ?? resource.label);

  return (
    <div>
      <header className="mb-8">
        <Link
          href={`/admin/${resource.key}`}
          className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/75 hover:text-ember"
        >
          ← {resource.plural}
        </Link>
        <h1 className="display mt-3 text-[clamp(1.5rem,3.5vw,2.25rem)] text-frost">{title}</h1>
      </header>

      <ResourceForm resource={resource} record={record} relationOptions={relationOptions} />
    </div>
  );
}
