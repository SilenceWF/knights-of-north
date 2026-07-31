import Image from "next/image";
import { Reveal } from "@/components/fx/Reveal";
import { Magnetic } from "@/components/fx/Magnetic";
import { CountdownBlocks } from "@/components/fx/Countdown";
import { Section, SectionHeader } from "@/components/ui/Section";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { getDrops } from "@/lib/content";
import type { Drop, DropStatus } from "@/lib/data/content";

/* ─────────────────────────────────────────────────────────────────
   MERCH DROPS
   Treated as a hype release, not a product grid: a countdown banner
   for the next window, then cards with real status semantics —
   live / queued / sold out / vaulted. Sold-out items stay visible and
   get stamped, because scarcity you can see is scarcity that sells
   the next drop.
   ───────────────────────────────────────────────────────────────── */

const statusMeta: Record<DropStatus, { label: string; className: string }> = {
  live: { label: "Available now", className: "bg-win/18 text-win" },
  queued: { label: "Dropping soon", className: "bg-ember/18 text-ember" },
  soldout: { label: "Sold out", className: "bg-orchid/15 text-lilac/70" },
  vault: { label: "Vaulted", className: "bg-void/60 text-lilac/75" },
};

function ProductPlate({ drop }: { drop: Drop }) {
  const [a, b] = drop.swatch;
  const dimmed = drop.status === "soldout" || drop.status === "vault";

  /* A real product shot replaces the generated plate entirely — the
     stamp still goes over the top so scarcity reads either way. */
  if (drop.image) {
    return (
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={drop.image}
          alt={drop.name}
          fill
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
          className={`object-cover transition-transform duration-500 ${
            dimmed ? "saturate-[0.4]" : ""
          }`}
        />
        {dimmed && (
          <div className="absolute inset-0 flex items-center justify-center bg-void/45">
            <span className="-rotate-[9deg] border-2 border-frost/45 px-4 py-2 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.3em] text-frost/70">
              {drop.status === "vault" ? "Vaulted" : "Sold out"}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative aspect-square overflow-hidden" aria-hidden>
      {/* Tight highlight over a dark base, then a vignette on top —
          a full-bleed accent gradient reads as washed-out, not premium. */}
      <div
        className={`absolute inset-0 transition-all duration-500 ${dimmed ? "saturate-[0.4]" : ""}`}
        style={{
          background: `radial-gradient(62% 55% at 30% 12%, ${b} 0%, transparent 64%), linear-gradient(158deg, ${a} 0%, #06040c 100%)`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-void/85 via-void/25 to-void/40" />

      {/* Woven-fabric texture so the plate reads as a garment */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,0.09) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.16) 0 1px, transparent 1px 4px)",
        }}
      />

      {/* Crest watermark */}
      <svg
        viewBox="0 0 64 72"
        className="absolute left-1/2 top-1/2 h-2/5 w-auto -translate-x-1/2 -translate-y-1/2 text-frost/[0.14]"
        fill="none"
      >
        <path
          d="M32 2.5 L59.5 13 V38.5 L32 69.5 L4.5 38.5 V13 Z"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M32 7 L34.7 17.3 L45 20 L34.7 22.7 L32 33 L29.3 22.7 L19 20 L29.3 17.3 Z"
          fill="currentColor"
        />
      </svg>

      {/* Sold-out / vault stamp */}
      {dimmed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="-rotate-[9deg] border-2 border-frost/45 px-4 py-2 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.3em] text-frost/70">
            {drop.status === "vault" ? "Vaulted" : "Sold out"}
          </span>
        </div>
      )}
    </div>
  );
}

export async function Drops() {
  const { all: drops, next: nextDrop } = await getDrops();
  return (
    <Section id="drops">
      <div className="rail">
        <SectionHeader
          index="05"
          eyebrow="Drops"
          title={
            <>
              Frostfall <span className="text-ember-grad">02</span>
            </>
          }
          lead="Limited runs, announced windows, no restocks on vaulted pieces. The Sworn get a 48-hour head start on every drop."
          action={
            <ButtonLink href="#drops" variant="glass">
              Full store <Arrow />
            </ButtonLink>
          }
        />

        {/* ── Next drop banner ─────────────────────────────────────── */}
        {nextDrop?.dropsAt && (
          <Reveal className="mb-8">
            <div className="glass glass-edge brackets grain relative overflow-hidden rounded-2xl">
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(75%_150%_at_88%_50%,rgba(255,95,15,0.2)_0%,transparent_62%)]"
              />
              <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="live-dot h-2 w-2 rounded-full bg-ember" />
                    <span className="label-micro text-ember">Next window opens</span>
                  </div>
                  <h3 className="display mt-3 text-[clamp(1.6rem,3.6vw,2.6rem)] text-frost">
                    {nextDrop.collection} — {nextDrop.name}
                  </h3>
                  <p className="mt-2 max-w-lg text-sm text-lilac/75">{nextDrop.note}</p>
                </div>

                <div className="flex flex-col items-start gap-4 lg:items-end">
                  <CountdownBlocks iso={nextDrop.dropsAt} doneLabel="Drop is live" />
                  <ButtonLink href="/contact?topic=support" size="sm">
                    Notify me <Arrow />
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        {/* ── Product grid ─────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
          {drops.map((d, i) => {
            const meta = statusMeta[d.status];
            const buyable = d.status === "live";

            return (
              <Reveal key={d.id} delay={i * 60}>
                <Magnetic className="relative h-full rounded-2xl" strength={5}>
                  <article className="glass glass-edge sweep group relative flex h-full flex-col overflow-hidden rounded-2xl">
                    <ProductPlate drop={d} />

                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-1 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] ${meta.className}`}
                        >
                          {meta.label}
                        </span>
                        {d.units && (
                          <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                            {d.units}
                          </span>
                        )}
                      </div>

                      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-lilac/70">
                        {d.collection}
                      </p>
                      <h3 className="display mt-1.5 text-[1.0625rem] leading-tight text-frost">
                        {d.name}
                      </h3>
                      <p className="mt-2 hidden text-xs leading-relaxed text-lilac/75 sm:block">
                        {d.note}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                        <span
                          className={`display text-lg ${
                            buyable ? "text-ember-grad" : "text-lilac/70"
                          }`}
                        >
                          {d.price}
                        </span>

                        {buyable ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-frost/[0.07] px-3 py-1.5 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-frost transition-colors duration-300 group-hover:bg-ember group-hover:text-void">
                            Add
                            <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden>
                              <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </span>
                        ) : d.status === "queued" ? (
                          <span className="font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-ember">
                            Queued
                          </span>
                        ) : (
                          <span className="font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-lilac/70">
                            Closed
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </Magnetic>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <p className="mt-6 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/70">
            Demo storefront — products, prices and stock are placeholder data
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
