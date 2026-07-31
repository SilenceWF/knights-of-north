import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SubmissionCard } from "./SubmissionCard";
import type { ContactSubmissionRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = status === "archived" || status === "read" ? status : "open";

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("contact_submissions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  // "Open" is the working view: everything not yet archived.
  if (filter === "open") query = query.neq("status", "archived");
  else query = query.eq("status", filter);

  const { data, error } = await query;
  const submissions = (data ?? []) as ContactSubmissionRow[];

  const tabs = [
    { id: "open", label: "Open" },
    { id: "read", label: "Read" },
    { id: "archived", label: "Archived" },
  ];

  return (
    <div>
      <header className="mb-8">
        <p className="label-micro text-ember">Inbox</p>
        <h1 className="display mt-3 text-[clamp(1.5rem,3.5vw,2.25rem)] text-frost">
          Contact submissions
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-lilac/75">
          Everything sent through the contact form, with the desk it was routed to. Replies go out
          from your own mail client — the site stores, it does not send.
        </p>
      </header>

      <div className="mb-6 flex gap-2">
        {tabs.map((t) => (
          <a
            key={t.id}
            href={`/admin/inbox?status=${t.id}`}
            className={`rounded-full px-4 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] transition-colors ${
              filter === t.id
                ? "bg-ember text-void"
                : "glass glass-edge text-lilac/75 hover:text-frost"
            }`}
          >
            {t.label}
          </a>
        ))}
      </div>

      {error && (
        <p className="mb-5 rounded-lg bg-live/12 px-4 py-3 text-sm text-live">{error.message}</p>
      )}

      {submissions.length === 0 ? (
        <div className="glass glass-edge rounded-2xl p-10 text-center">
          <p className="display text-lg text-frost">Empty</p>
          <p className="mt-2 text-sm text-lilac/75">
            {filter === "open" ? "No open messages." : `Nothing ${filter}.`}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {submissions.map((s) => (
            <SubmissionCard key={s.id} submission={s} />
          ))}
        </ul>
      )}
    </div>
  );
}
