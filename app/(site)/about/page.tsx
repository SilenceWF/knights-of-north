import type { Metadata } from "next";
import { Aurora, Starfield } from "@/components/fx/Aurora";
import { Reveal } from "@/components/fx/Reveal";
import { StatCounter } from "@/components/fx/StatCounter";
import { Crest } from "@/components/brand/Crest";
import { Section, SectionHeader, Rule } from "@/components/ui/Section";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { Partners } from "@/components/sections/Partners";
import { Saga } from "@/components/sections/Saga";
import {
  getOrg,
  getValues,
  getLeadership,
  getKeep,
  getStats,
  getDivisions,
  getTotalAthletes,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Knights of North is a Nordic esports organisation founded in Oslo in 2019. Four divisions, nineteen athletes, an academy pipeline and a purpose-built performance facility.",
};

export const revalidate = 3600;

export default async function AboutPage() {
  const [org, values, leadership, keep, stats, divisions, totalAthletes] = await Promise.all([
    getOrg(),
    getValues(),
    getLeadership(),
    getKeep(),
    getStats(),
    getDivisions(),
    getTotalAthletes(),
  ]);
  const { facts: keepFacts, features: keepFeatures } = keep;

  return (
    <>
      {/* ── Page header ─────────────────────────────────────────── */}
      <section className="relative flex min-h-[78svh] items-end overflow-hidden pb-16 pt-36">
        <Aurora />
        <Starfield count={60} />

        <div className="rail relative z-10">
          <Reveal>
            <div className="mb-6 flex items-center gap-3">
              <span className="label-micro text-ember">The organisation</span>
              <span className="h-px w-10 bg-gradient-to-r from-ember to-transparent" />
              <span className="label-micro text-lilac/75">Est. {org.founded}</span>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="display max-w-4xl text-[clamp(2.5rem,8vw,7rem)]">
              <span className="text-frost-grad">We built the reason </span>
              <span className="text-ember-grad">to stay.</span>
            </h1>
          </Reveal>

          <Reveal delay={170}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-lilac/80">
              For a decade, the best Nordic players left for central Europe the moment they got
              good — because there was nothing here worth staying for. No facilities, no salaries
              worth the name, no path from amateur to stage. We are the correction.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Manifesto ───────────────────────────────────────────── */}
      <Section className="border-y border-orchid/10 bg-abyss/40">
        <div className="rail">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
            <Reveal>
              <div className="lg:sticky lg:top-32">
                <Crest className="h-14 w-auto" animated uid="abt" />
                <p className="display mt-6 text-[clamp(1.6rem,3.4vw,2.5rem)] leading-[0.95]">
                  {org.latin}
                </p>
                <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-ember">
                  {org.latinTranslation}
                </p>
                <p className="mt-8 max-w-xs text-sm leading-relaxed text-lilac/75">
                  {org.motto} Four words on a whiteboard in 2019, still the only thing on the wall
                  of every scrim room at {org.facility.split("—")[0].trim()}.
                </p>
              </div>
            </Reveal>

            <div className="space-y-10">
              {values.map((v, i) => (
                <Reveal key={v.n} delay={i * 70}>
                  <div className="group flex gap-6">
                    <span className="display shrink-0 text-2xl text-hollow transition-colors duration-500">
                      {v.n}
                    </span>
                    <div>
                      <h2 className="display text-[clamp(1.25rem,2.4vw,1.75rem)] text-frost">
                        {v.title}
                      </h2>
                      <p className="mt-3 text-[0.9375rem] leading-relaxed text-lilac/70">{v.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── By the numbers ──────────────────────────────────────── */}
      <Section>
        <div className="rail">
          <SectionHeader
            index="01"
            eyebrow="By the numbers"
            title={
              <>
                Seven years of <span className="text-ember-grad">receipts</span>
              </>
            }
            align="center"
          />

          <Reveal>
            <dl className="glass glass-edge grain relative grid grid-cols-2 overflow-hidden rounded-2xl md:grid-cols-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="relative px-6 py-9 text-center [&:not(:last-child)]:after:absolute [&:not(:last-child)]:after:inset-y-6 [&:not(:last-child)]:after:right-0 [&:not(:last-child)]:after:w-px [&:not(:last-child)]:after:bg-orchid/12"
                >
                  <dd className="display text-[clamp(2.25rem,5.5vw,3.75rem)] text-ember-grad">
                    <StatCounter
                      value={s.value}
                      suffix={s.suffix}
                      decimals={s.decimals}
                    />
                  </dd>
                  <dt className="label-micro mt-3 text-lilac/75">{s.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>

          <Rule className="mt-16" />

          {/* Division summary */}
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {divisions.map((d, i) => (
              <Reveal key={d.id} delay={i * 70}>
                <div className="glass glass-edge sweep group relative h-full overflow-hidden rounded-2xl p-6">
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-[0.16]"
                    style={{
                      background: `radial-gradient(90% 90% at 15% 0%, ${d.accent} 0%, transparent 60%)`,
                    }}
                  />
                  <div className="relative">
                    <p className="label-micro" style={{ color: d.accent }}>
                      {d.gameShort}
                    </p>
                    <h3 className="display mt-2.5 text-lg text-frost">{d.game}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-lilac/75">{d.league}</p>
                    <div className="mt-5 flex items-end justify-between border-t border-orchid/10 pt-4">
                      <div>
                        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                          Since {d.established}
                        </p>
                        <p className="mt-0.5 font-mono text-xs font-bold text-frost">
                          {d.standing}
                        </p>
                      </div>
                      <p className="display text-2xl text-lilac/70">{d.roster.length}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── The Keep ────────────────────────────────────────────── */}
      <Section id="keep" className="border-y border-orchid/10 bg-abyss/40">
        <div className="rail">
          <SectionHeader
            index="02"
            eyebrow="The facility"
            title={
              <>
                The <span className="text-ember-grad">Keep</span>
              </>
            }
            lead={`${org.facility}. Built for a decade rather than a season — and the single biggest reason players stop treating the Nordics as a stepping stone.`}
          />

          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <Reveal>
              <div className="glass glass-edge brackets grain relative h-full min-h-[22rem] overflow-hidden rounded-2xl">
                {/* Generated facility plate */}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(100%_100%_at_20%_0%,rgba(109,52,212,0.42)_0%,transparent_62%),linear-gradient(160deg,#180f2d_0%,#06040c_100%)]"
                />
                {/* Architectural grid */}
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-[0.16]"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(196,171,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(196,171,255,0.35) 1px, transparent 1px)",
                    backgroundSize: "48px 48px",
                  }}
                />
                <svg
                  viewBox="0 0 400 140"
                  preserveAspectRatio="none"
                  className="absolute inset-x-0 bottom-0 h-1/2 w-full text-violet/50"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M0 140V84l58-46 38 32 52-58 44 50 38-28 62 52 46-34 62 54v14z" opacity=".6" />
                  <path d="M0 140V108l66-36 44 28 56-40 48 42 40-22 66 40 52-26 68 44v10z" />
                </svg>

                <div className="relative flex h-full flex-col justify-end p-7 sm:p-8">
                  <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                    {keepFacts.map((f) => (
                      <div key={f.label}>
                        <dd className="display text-2xl text-frost">
                          {f.value}
                          <span className="text-base text-ember">{f.unit}</span>
                        </dd>
                        <dt className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/75">
                          {f.label}
                        </dt>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </Reveal>

            <Reveal delay={110}>
              <div className="glass glass-edge relative h-full overflow-hidden rounded-2xl p-7 sm:p-8">
                <p className="label-micro text-ember">What is inside</p>
                <ul className="mt-6 space-y-4">
                  {keepFeatures.map((f, i) => (
                    <li key={f} className="flex gap-4 border-b border-orchid/10 pb-4 last:border-0">
                      <span className="label-micro shrink-0 pt-0.5 text-lilac/70">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm leading-relaxed text-lilac/75">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* ── Leadership ──────────────────────────────────────────── */}
      <Section>
        <div className="rail">
          <SectionHeader
            index="03"
            eyebrow="Behind the crest"
            title={
              <>
                The people who <span className="text-ember-grad">answer for it</span>
              </>
            }
            lead="Small staff, no layers. If a decision affects the rosters, one of these four made it and will explain it."
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {leadership.map((p, i) => (
              <Reveal key={p.name} delay={i * 80}>
                <div className="glass glass-edge sweep group relative flex h-full flex-col overflow-hidden rounded-2xl p-6">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet to-amethyst">
                    <span className="display text-xl text-frost">{p.initial}</span>
                  </span>
                  <h3 className="display mt-5 text-base leading-tight text-frost">{p.name}</h3>
                  <p className="mt-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ember">
                    {p.role}
                  </p>
                  <p className="mt-4 text-xs leading-relaxed text-lilac/75">{p.bio}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Academy ─────────────────────────────────────────────── */}
      <Section id="academy" className="border-t border-orchid/10">
        <div className="rail">
          <Reveal>
            <div className="glass glass-edge brackets grain relative overflow-hidden rounded-3xl">
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(70%_120%_at_88%_20%,rgba(255,95,15,0.2)_0%,transparent_60%)]"
              />
              <div className="relative grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
                <div>
                  <span className="label-micro text-ember">The academy</span>
                  <h2 className="display mt-4 text-[clamp(1.85rem,4.4vw,3.25rem)]">
                    Seven of nineteen
                    <br />
                    <span className="text-ember-grad">came from here.</span>
                  </h2>
                  <p className="mt-6 max-w-xl text-[0.9375rem] leading-relaxed text-lilac/75">
                    Sixteen desks on the second floor of The Keep, in the same building as the main
                    rosters — not a satellite programme in another city. Nordic residents aged
                    16–21, all four titles, salaried from day one with housing included. Every
                    application is read by the head coach of that division rather than a recruiter.
                  </p>
                  <p className="mt-4 max-w-xl text-[0.9375rem] leading-relaxed text-lilac/75">
                    Every contract carries a guaranteed exit clause. If a tier-one org comes calling
                    and it is the right move for the player, they go with our blessing and a
                    transfer fee that funds the next intake.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <ButtonLink href="/contact?topic=tryout" size="lg">
                      Apply for the 2027 intake <Arrow />
                    </ButtonLink>
                    <ButtonLink href="/#teams" variant="glass" size="lg">
                      See who made it
                    </ButtonLink>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-5">
                  {[
                    { v: "16", l: "Academy desks" },
                    { v: "7", l: `Promoted to the ${totalAthletes}-strong main roster` },
                    { v: "4", l: "Titles covered" },
                    { v: "€0", l: "Cost to the player" },
                  ].map((x) => (
                    <div key={x.l} className="glass glass-edge rounded-xl p-5">
                      <dd className="display text-3xl text-frost">{x.v}</dd>
                      <dt className="mt-2 font-mono text-[0.5625rem] uppercase leading-relaxed tracking-[0.14em] text-lilac/75">
                        {x.l}
                      </dt>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      <Saga />
      <Partners />
    </>
  );
}
