import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, requireOwner } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resourceByKey } from "@/lib/admin/resources";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { loadRelationOptions } from "@/lib/admin/relations";

export const dynamic = "force-dynamic";

function formatCell(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC",
    }).format(new Date(value));
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(value));
  }
  return String(value);
}

export default async function ResourceListPage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource: key } = await params;
  const resource = resourceByKey(key);
  if (!resource) notFound();

  if (resource.ownerOnly) await requireOwner();
  else await requireAdmin();

  const supabase = await createSupabaseServerClient();

  /* A singleton has no list — go straight to editing the one row. */
  if (resource.singleton) {
    const { data } = await supabase.from(resource.table).select("*").eq("id", 1).maybeSingle();
    const relationOptions = await loadRelationOptions(resource);

    return (
      <div>
        <header className="mb-8">
          <p className="label-micro text-ember">{resource.group}</p>
          <h1 className="display mt-3 text-[clamp(1.5rem,3.5vw,2.25rem)] text-frost">
            {resource.plural}
          </h1>
        </header>

        {data ? (
          <ResourceForm
            resource={resource}
            record={data as Record<string, unknown>}
            relationOptions={relationOptions}
          />
        ) : (
          <p className="glass glass-edge rounded-xl p-5 text-sm text-lilac/75">
            No settings row yet. Apply the seed migration — see the README runbook.
          </p>
        )}
      </div>
    );
  }

  const { data, error } = await supabase
    .from(resource.table)
    .select("*")
    .order(resource.orderBy.column, { ascending: resource.orderBy.ascending ?? true });

  const rows = (data ?? []) as Record<string, unknown>[];

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-micro text-ember">{resource.group}</p>
          <h1 className="display mt-3 text-[clamp(1.5rem,3.5vw,2.25rem)] text-frost">
            {resource.plural}
          </h1>
          {resource.description && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-lilac/75">
              {resource.description}
            </p>
          )}
        </div>

        <Link
          href={`/admin/${resource.key}/new`}
          className="rounded-full bg-gradient-to-r from-ember to-flare px-5 py-2.5 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-void transition-all hover:brightness-110"
        >
          + New {resource.label.toLowerCase()}
        </Link>
      </header>

      {error && (
        <p className="mb-5 rounded-lg bg-live/12 px-4 py-3 text-sm text-live">{error.message}</p>
      )}

      {rows.length === 0 ? (
        <div className="glass glass-edge rounded-2xl p-10 text-center">
          <p className="display text-lg text-frost">Nothing here yet</p>
          <p className="mt-2 text-sm text-lilac/75">
            Create the first {resource.label.toLowerCase()} to see it on the site.
          </p>
        </div>
      ) : (
        <div className="glass glass-edge overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b border-orchid/12">
                  {resource.listColumns.map((c) => (
                    <th
                      key={c.name}
                      className="px-4 py-3 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.16em] text-lilac/70"
                    >
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={String(row.id)}
                    className="border-b border-orchid/8 last:border-0 hover:bg-orchid/5"
                  >
                    {resource.listColumns.map((c, i) => (
                      <td
                        key={c.name}
                        className={`px-4 py-3 ${
                          i === 0 ? "font-semibold text-frost" : "text-lilac/75"
                        }`}
                      >
                        <span className="line-clamp-1">{formatCell(row[c.name])}</span>
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/${resource.key}/${String(row.id)}`}
                        className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-ember hover:text-flare"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
