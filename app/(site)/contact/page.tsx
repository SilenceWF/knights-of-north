import type { Metadata } from "next";
import { Suspense } from "react";
import { Aurora, Starfield } from "@/components/fx/Aurora";
import { Reveal } from "@/components/fx/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { ContactForm } from "@/components/sections/ContactForm";
import { getOrg, getFaqs, getContactTopics } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach Knights of North — partnerships, tryouts and academy intake, press enquiries, and merch support. Every topic routes to the desk that owns it.",
};

export const revalidate = 3600;

export default async function ContactPage() {
  const [org, faqs, topics] = await Promise.all([getOrg(), getFaqs(), getContactTopics()]);

  const channels = [
    { label: "General", value: org.email, note: "Anything that does not fit elsewhere" },
    {
      label: "Partnerships",
      value: org.partnerEmail,
      note: "Brand deals, jersey placement, activations",
    },
    {
      label: "Press",
      value: org.pressEmail,
      note: "Interviews, assets, statements — 24h turnaround",
    },
    {
      label: "Tryouts",
      value: org.tryoutEmail,
      note: "Academy intake and coaching applications",
    },
  ];

  return (
    <>
      {/* ── Header ──────────────────────────────────────────────── */}
      <section className="relative flex min-h-[60svh] items-end overflow-hidden pb-14 pt-36">
        <Aurora />
        <Starfield count={45} />

        <div className="rail relative z-10">
          <Reveal>
            <div className="mb-6 flex items-center gap-3">
              <span className="label-micro text-ember">Contact</span>
              <span className="h-px w-10 bg-gradient-to-r from-ember to-transparent" />
              <span className="label-micro text-lilac/75">{org.hq}</span>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="display max-w-3xl text-[clamp(2.5rem,7.5vw,6rem)]">
              <span className="text-frost-grad">Raise the </span>
              <span className="text-ember-grad">signal.</span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-lilac/80">
              Pick a topic and it goes straight to the desk that owns it — with a stated turnaround,
              so you know what you are waiting for.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Form + channels ─────────────────────────────────────── */}
      <Section className="border-t border-orchid/10">
        <div className="rail">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
            <Reveal>
              <Suspense
                fallback={
                  <div className="glass glass-edge h-[42rem] animate-pulse rounded-2xl" />
                }
              >
                <ContactForm topics={topics} />
              </Suspense>
            </Reveal>

            {/* Sidebar */}
            <div className="flex flex-col gap-4">
              <Reveal delay={90}>
                <div className="glass glass-edge grain relative overflow-hidden rounded-2xl p-6 sm:p-7">
                  <p className="label-micro text-ember">Direct lines</p>
                  <ul className="mt-5 space-y-4">
                    {channels.map((c) => (
                      <li key={c.value} className="border-b border-orchid/10 pb-4 last:border-0 last:pb-0">
                        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-lilac/70">
                          {c.label}
                        </p>
                        <a
                          href={`mailto:${c.value}`}
                          className="mt-1 block break-all font-mono text-sm text-frost transition-colors hover:text-ember"
                        >
                          {c.value}
                        </a>
                        <p className="mt-1 text-xs text-lilac/75">{c.note}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={150}>
                <div className="glass glass-edge brackets grain relative overflow-hidden rounded-2xl p-6 sm:p-7">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(80%_100%_at_100%_0%,rgba(109,52,212,0.24)_0%,transparent_62%)]"
                  />
                  <div className="relative">
                    <p className="label-micro text-ember">The Keep</p>
                    <p className="display mt-3 text-lg leading-tight text-frost">{org.facility}</p>
                    <p className="mt-2 text-sm text-lilac/75">
                      Open days are announced to The Sworn Discord roughly three weeks ahead. We do
                      not take drop-in visits — there are people scrimming.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {org.socials.map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-orchid/12 px-3 py-2 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-lilac transition-colors hover:bg-ember/25 hover:text-ember"
                        >
                          {s.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </Section>

      {/* ── FAQ ─────────────────────────────────────────────────── */}
      <Section className="border-t border-orchid/10 bg-abyss/40">
        <div className="rail">
          <SectionHeader
            eyebrow="Before you write"
            title={
              <>
                Asked <span className="text-ember-grad">often</span>
              </>
            }
            lead="Four answers that save everyone a round trip."
          />

          {/* Native details/summary — keyboard and screen-reader
              accessible with no JavaScript at all. */}
          <div className="mx-auto max-w-3xl space-y-3">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={i * 70}>
                <details className="glass glass-edge group relative overflow-hidden rounded-xl [&[open]_.chev]:rotate-45">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-baseline gap-4">
                      <span className="label-micro shrink-0 text-ember/70">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[0.9375rem] font-semibold text-frost">{f.q}</span>
                    </span>
                    <span
                      className="chev relative flex h-6 w-6 shrink-0 items-center justify-center transition-transform duration-400 [transition-timing-function:var(--ease-out-expo)]"
                      aria-hidden
                    >
                      <span className="absolute h-[1.5px] w-3 bg-ember" />
                      <span className="absolute h-3 w-[1.5px] bg-ember" />
                    </span>
                  </summary>
                  <div className="px-5 pb-5 pl-[3.4rem]">
                    <p className="text-sm leading-relaxed text-lilac/70">{f.a}</p>
                  </div>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
