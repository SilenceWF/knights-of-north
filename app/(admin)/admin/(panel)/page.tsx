import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resources } from "@/lib/admin/resources";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  /* One head-count query per table. `head: true` returns the count
     without the rows, so this stays cheap as content grows. */
  const countable = resources.filter((r) => !r.singleton);
  const counts = await Promise.all(
    countable.map(async (r) => {
      const { count } = await supabase.from(r.table).select("*", { count: "exact", head: true });
      return { resource: r, count: count ?? 0 };
    }),
  );

  const { count: newSubmissions } = await supabase
    .from("contact_submissions")
    .select("*", { count: "exact", head: true })
    .eq("status", "new");

  const { data: upcoming } = await supabase
    .from("matches")
    .select("opponent, tournament, starts_at")
    .eq("status", "upcoming")
    .order("starts_at")
    .limit(3);

  return (
    <div>
      <header className="mb-10">
        <p className="label-micro text-ember">Dashboard</p>
        <h1 className="display mt-3 text-[clamp(1.75rem,4vw,2.75rem)]">
          <span className="text-frost-grad">Welcome back, </span>
          <span className="text-ember-grad">
            {(admin.full_name || admin.email).split(" ")[0].split("@")[0]}
          </span>
        </h1>
      </header>

      {/* Inbox callout */}
      <Link
        href="/admin/inbox"
        className={`glass glass-edge mb-8 flex items-center justify-between gap-4 rounded-2xl p-5 transition-colors ${
          newSubmissions ? "glow-ember" : ""
        }`}
      >
        <div>
          <p className="label-micro text-ember">Inbox</p>
          <p className="display mt-2 text-xl text-frost">
            {newSubmissions
              ? `${newSubmissions} unread message${newSubmissions === 1 ? "" : "s"}`
              : "Nothing unread"}
          </p>
        </div>
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/75">
          Open →
        </span>
      </Link>

      {/* Next fixtures */}
      {upcoming && upcoming.length > 0 && (
        <div className="glass glass-edge mb-8 rounded-2xl p-5">
          <p className="label-micro mb-4 text-lilac/75">Next up</p>
          <ul className="space-y-2.5">
            {upcoming.map((m) => (
              <li key={`${m.opponent}-${m.starts_at}`} className="flex flex-wrap items-baseline gap-x-3">
                <span className="display text-sm text-frost">KON vs {m.opponent}</span>
                <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/70">
                  {new Intl.DateTimeFormat("en-GB", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                    timeZone: "UTC",
                  }).format(new Date(m.starts_at))}{" "}
                  UTC · {m.tournament}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Content counts */}
      <p className="label-micro mb-4 text-lilac/75">Content</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {counts
          .filter(({ resource }) => !resource.ownerOnly || admin.role === "owner")
          .map(({ resource, count }) => (
            <Link
              key={resource.key}
              href={`/admin/${resource.key}`}
              className="glass glass-edge sweep group relative overflow-hidden rounded-xl p-4 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-frost">{resource.plural}</span>
                <span className="display text-xl text-ember-grad">{count}</span>
              </div>
              <span className="mt-1 block font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                {resource.group}
              </span>
            </Link>
          ))}

        <Link
          href="/admin/settings"
          className="glass glass-edge sweep group relative overflow-hidden rounded-xl p-4 transition-transform hover:-translate-y-0.5"
        >
          <span className="text-sm font-semibold text-frost">Org settings</span>
          <span className="mt-1 block font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
            Name, mottos, emails, socials
          </span>
        </Link>
      </div>
    </div>
  );
}
