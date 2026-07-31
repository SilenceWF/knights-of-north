import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, requireOwner } from "@/lib/auth/guards";
import { resourceByKey } from "@/lib/admin/resources";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { loadRelationOptions } from "@/lib/admin/relations";

export const dynamic = "force-dynamic";

export default async function NewRecordPage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource: key } = await params;
  const resource = resourceByKey(key);
  if (!resource || resource.singleton) notFound();

  if (resource.ownerOnly) await requireOwner();
  else await requireAdmin();

  const relationOptions = await loadRelationOptions(resource);

  return (
    <div>
      <header className="mb-8">
        <Link
          href={`/admin/${resource.key}`}
          className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/75 hover:text-ember"
        >
          ← {resource.plural}
        </Link>
        <h1 className="display mt-3 text-[clamp(1.5rem,3.5vw,2.25rem)] text-frost">
          New {resource.label.toLowerCase()}
        </h1>
        {resource.description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-lilac/75">
            {resource.description}
          </p>
        )}
      </header>

      <ResourceForm resource={resource} relationOptions={relationOptions} />
    </div>
  );
}
