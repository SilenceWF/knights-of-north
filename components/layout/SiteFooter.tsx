import Link from "next/link";
import { Crest } from "@/components/brand/Crest";
import { Button } from "@/components/ui/Button";
import { getOrg, getDivisions } from "@/lib/content";

/* ─────────────────────────────────────────────────────────────────
   FOOTER
   Ends on the wordmark at maximum scale — the last thing you see is
   the name, cut off by the viewport edge like a stadium banner.
   ───────────────────────────────────────────────────────────────── */

const columns = [
  {
    title: "Compete",
    links: [
      { label: "Divisions", href: "/#teams" },
      { label: "Fixtures", href: "/#fixtures" },
      { label: "The saga", href: "/#saga" },
      { label: "Academy", href: "/about#academy" },
    ],
  },
  {
    title: "Watch",
    links: [
      { label: "Live now", href: "/#live" },
      { label: "Creator collective", href: "/#creators" },
      { label: "News", href: "/#news" },
    ],
  },
  {
    title: "Org",
    links: [
      { label: "About", href: "/about" },
      { label: "The Keep", href: "/about#keep" },
      { label: "Contact", href: "/contact" },
      { label: "Partnerships", href: "/contact?topic=partnership" },
    ],
  },
];

export async function SiteFooter() {
  const [org, divisions] = await Promise.all([getOrg(), getDivisions()]);
  return (
    <footer className="relative overflow-hidden border-t border-orchid/12 bg-abyss">
      {/* Aurora bleed from the top edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(80%_100%_at_50%_0%,rgba(109,52,212,0.22),transparent_70%)]"
      />

      <div className="rail relative py-20">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_2fr]">
          {/* Ravens signup */}
          <div>
            <div className="flex items-center gap-3">
              <Crest className="h-10 w-auto" uid="ftr" />
              <div>
                <p className="display text-lg text-frost">Knights of North</p>
                <p className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-ember">
                  {org.latin}
                </p>
              </div>
            </div>

            <h3 className="display mt-8 text-3xl">
              Send the <span className="text-ember-grad">ravens</span>
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-lilac/70">
              Roster moves, drop windows and fixture reminders. One message a week, no filler, and
              The Sworn always hear it first.
            </p>

            <form className="mt-6 flex max-w-sm flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="ravens-email">
                Email address
              </label>
              <input
                id="ravens-email"
                type="email"
                required
                placeholder="you@domain.com"
                className="glass glass-edge min-w-0 flex-1 rounded-full px-4 py-3 font-mono text-xs text-frost placeholder:text-lilac/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-ember"
              />
              <Button type="submit" size="md" className="shrink-0">
                Subscribe
              </Button>
            </form>
            <p className="mt-2.5 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
              Demo form — not wired to a provider
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="label-micro mb-4 text-ember/80">{col.title}</p>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-sm text-lilac/70 transition-colors hover:text-ember"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <p className="label-micro mb-4 text-ember/80">Follow</p>
              <ul className="space-y-2.5">
                {org.socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-lilac/70 transition-colors hover:text-ember"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Division strip */}
        <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-orchid/10 pt-8">
          <span className="label-micro text-lilac/70">Divisions</span>
          {divisions.map((d) => (
            <Link
              key={d.id}
              href="/#teams"
              className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-lilac/75 transition-colors hover:text-ember"
            >
              {d.game}
            </Link>
          ))}
        </div>

        {/* Legal */}
        <div className="mt-8 flex flex-col-reverse gap-4 text-xs text-lilac/70 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono">
            © {new Date().getFullYear()} {org.name} · {org.hq}
          </p>
          <div className="flex flex-wrap gap-5 font-mono">
            <Link href="/contact" className="transition-colors hover:text-lilac">
              Press kit
            </Link>
            <span className="cursor-default">Privacy</span>
            <span className="cursor-default">Terms</span>
            <span className="cursor-default">Cookies</span>
          </div>
        </div>
      </div>

      {/* Oversized wordmark, clipped by the viewport */}
      <div aria-hidden className="relative select-none overflow-hidden">
        <p className="display translate-y-[22%] whitespace-nowrap text-center text-[clamp(4rem,17vw,15rem)] leading-none text-hollow opacity-45">
          Hold the north
        </p>
      </div>
    </footer>
  );
}
