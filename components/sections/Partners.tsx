import { getPartners } from "@/lib/content";

/* ─────────────────────────────────────────────────────────────────
   PARTNERS
   An infinite marquee instead of a static logo wall — a wall of
   wordmarks in one row always looks thin, a moving band looks like a
   roster. The track is duplicated and translated -50%, so the loop is
   seamless. Pauses on hover; frozen entirely under reduced-motion.
   ───────────────────────────────────────────────────────────────── */

export async function Partners() {
  const partners = await getPartners();
  const row = [...partners, ...partners];

  return (
    <section
      aria-label="Partners and sponsors"
      className="relative overflow-hidden border-y border-orchid/10 bg-abyss/60 py-10"
    >
      <div className="rail mb-6 flex items-center gap-3">
        <span className="label-micro text-lilac/70">Backed by</span>
        <span className="h-px flex-1 bg-gradient-to-r from-orchid/25 to-transparent" />
      </div>

      {/* Edge fades hide the loop seam */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-abyss to-transparent sm:w-40"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-abyss to-transparent sm:w-40"
      />

      <div
        className="marquee-track flex w-max"
        style={{ "--marquee-dur": "46s" } as React.CSSProperties}
      >
        {row.map((p, i) => (
          <span
            key={`${p}-${i}`}
            className="display shrink-0 px-8 text-[clamp(1.1rem,2.4vw,1.75rem)] text-lilac/70 transition-colors duration-300 hover:text-ember sm:px-12"
          >
            {p}
          </span>
        ))}
      </div>

      <div className="rail mt-6">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/70">
          Placeholder partner names — invented for this build
        </p>
      </div>
    </section>
  );
}
